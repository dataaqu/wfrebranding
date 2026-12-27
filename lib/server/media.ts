import "server-only";
import { randomUUID } from "node:crypto";
import { and, inArray, or, sql } from "drizzle-orm";
import sharp, { type Sharp } from "sharp";
import { db } from "./db";
import { deleteFiles, putFile } from "./files";
import { media } from "./schema";

/* Blog photos. Each upload is turned upright, stripped of its metadata (phones store the location) and saved as WebP
   in three widths, plus a 1200x630 JPEG for link previews. Served by app/media/[file]. */
const WIDTHS = [640, 1280, 2000];
const names = (id: string) => [...WIDTHS.map((w) => `${id}-${w}.webp`), `${id}-share.jpg`];
export const mediaKey = (file: string) => `media/${file}`;

export class BadPhoto extends Error {}
export async function savePhoto(input: Buffer) {
  let image: Sharp, width: number, height: number;
  try {
    const m = await sharp(input).metadata();
    if (!["jpeg", "png", "webp"].includes(m.format)) throw 0;
    ({ width, height } = m.autoOrient);
    image = sharp(await sharp(input).autoOrient().resize({ width: 2000, withoutEnlargement: true }).toBuffer());
  } catch { throw new BadPhoto(); }
  const id = randomUUID();
  const files = await Promise.all([
    ...WIDTHS.map((w) => image.clone().resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()),
    image.clone().resize(1200, 630, { fit: "cover" }).flatten({ background: "#ffffff" }).jpeg({ quality: 82 }).toBuffer(),
  ]);
  await db.insert(media).values({ id, width, height }); // first: if the upload fails half-way, sweepMedia still knows about the files
  await Promise.all(names(id).map((n, i) => putFile(mediaKey(n), files[i], n.endsWith("jpg") ? "image/jpeg" : "image/webp")));
  return { id, width, height };
}

/** Deletes photos no article uses: the given ones (a deleted article's) and leftovers older than a week.
    The rows are locked first and checked after: a save that is adding one of them (savePost locks them too) either
    finishes before the check and keeps the photo, or finds it gone and says so. Files go before the rows, so a
    storage error leaves the rows for the next try. */
export async function sweepMedia(ids: string[] = []) {
  await db.transaction(async (tx) => {
    const old = sql`${media.createdAt} < now() - interval '7 days'`;
    const found = (await tx.select({ id: media.id }).from(media).where(ids.length ? or(inArray(media.id, ids), old) : old).orderBy(media.id).for("update")).map((r) => r.id);
    if (!found.length) return;
    const m = sql`${media.id}`;
    const unused = (await tx.select({ id: media.id }).from(media).where(and(inArray(media.id, found),
      sql`not exists (select 1 from post p where p.cover_id = ${m} or p.share_id = ${m})`,
      sql`not exists (select 1 from post_text t where position(${m} in t.body::text) > 0)`))).map((r) => r.id);
    if (!unused.length) return;
    await deleteFiles(unused.flatMap((id) => names(id).map(mediaKey)));
    await tx.delete(media).where(inArray(media.id, unused));
  });
}
