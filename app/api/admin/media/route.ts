import { currentAdmin } from "@/lib/server/auth";
import { readBody } from "@/lib/server/request";
import { BadPhoto, savePhoto } from "@/lib/server/media";

const MAX = 15 * 1024 * 1024;

/** Photo upload from the editor: the file itself is the request body. */
export async function POST(req: Request) {
  if (!(await currentAdmin())) return Response.json({ error: "სესია დასრულდა. შედით თავიდან." }, { status: 401 });
  const tooBig = () => Response.json({ error: "ფოტო 15 MB-ზე დიდია." }, { status: 413 });
  const file = await readBody(req, MAX);
  if (!file) return tooBig();
  try { return Response.json(await savePhoto(file)); }
  catch (e) {
    if (e instanceof BadPhoto) return Response.json({ error: "ეს ფაილი ვერ წავიკითხეთ. ატვირთეთ JPG, PNG ან WebP." }, { status: 400 });
    console.error("photo upload", e);
    return Response.json({ error: "ფოტო ვერ აიტვირთა. სცადეთ თავიდან." }, { status: 500 });
  }
}
