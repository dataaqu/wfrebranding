/* Database tables. After a change: `npm run db:generate`, then `npm run db:migrate` (Railway migrates on every deploy). */
import type { DocNode } from "../article";
import { JOB_TYPES } from "../jobs";
import { bigint, boolean, date, index, integer, jsonb, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

const at = (name: string) => timestamp(name, { withTimezone: true });
const created = () => at("created_at").notNull().defaultNow();
const updated = () => at("updated_at").notNull().defaultNow();

/* --- sign-in: names and fields as Better Auth expects them --- */
export const user = pgTable("user", {
  id: text("id").primaryKey(), name: text("name").notNull(), email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false), image: text("image"), createdAt: created(), updatedAt: updated(),
});
export const session = pgTable("session", {
  id: text("id").primaryKey(), token: text("token").notNull().unique(), expiresAt: at("expires_at").notNull(),
  ipAddress: text("ip_address"), userAgent: text("user_agent"), createdAt: created(), updatedAt: updated(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
}, (t) => [index("session_user_idx").on(t.userId)]);
export const account = pgTable("account", {
  id: text("id").primaryKey(), accountId: text("account_id").notNull(), providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"), refreshToken: text("refresh_token"), idToken: text("id_token"),
  accessTokenExpiresAt: at("access_token_expires_at"), refreshTokenExpiresAt: at("refresh_token_expires_at"),
  scope: text("scope"), password: text("password"), createdAt: created(), updatedAt: updated(),
}, (t) => [index("account_user_idx").on(t.userId)]);
export const verification = pgTable("verification", {
  id: text("id").primaryKey(), identifier: text("identifier").notNull(), value: text("value").notNull(),
  expiresAt: at("expires_at").notNull(), createdAt: created(), updatedAt: updated(),
});
export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(), key: text("key").notNull().unique(), count: integer("count").notNull(), lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

/* --- blog --- */
/** An uploaded photo. The files are in the bucket as media/<id>-<size> (see media.ts). */
export const media = pgTable("media", { id: text("id").primaryKey(), width: integer("width").notNull(), height: integer("height").notNull(), createdAt: created() });
/** One article; its texts are in post_text, one row per language that has anything written. */
export const post = pgTable("post", {
  id: text("id").primaryKey(), slug: text("slug").notNull().unique(), status: text("status", { enum: ["draft", "published"] }).notNull(),
  date: date("date", { mode: "string" }).notNull(),
  coverId: text("cover_id").references(() => media.id), shareId: text("share_id").references(() => media.id),
  publishedAt: at("published_at"), // first publication; from then on a changed address leaves a redirect
  createdAt: created(), updatedAt: updated(),
}, (t) => [index("post_list_idx").on(t.status, t.date)]);
export const postText = pgTable("post_text", {
  postId: text("post_id").notNull().references(() => post.id, { onDelete: "cascade" }), lang: text("lang", { enum: ["en", "ka"] }).notNull(),
  title: text("title").notNull(), excerpt: text("excerpt").notNull(), tag: text("tag").notNull(), body: jsonb("body").$type<DocNode>().notNull(),
  coverAlt: text("cover_alt").notNull(), seoTitle: text("seo_title").notNull(), seoDescription: text("seo_description").notNull(),
  ready: boolean("ready").notNull(), // everything a visitor needs is filled in: only then does this language show
}, (t) => [primaryKey({ columns: [t.postId, t.lang] })]);
/** Earlier addresses of published articles; they redirect to the current one. */
export const postOldSlug = pgTable("post_old_slug", { slug: text("slug").primaryKey(), postId: text("post_id").notNull().references(() => post.id, { onDelete: "cascade" }) });

/* --- vacancies --- */
export const job = pgTable("job", {
  id: text("id").primaryKey(), slug: text("slug").notNull().unique(), status: text("status", { enum: ["draft", "published"] }).notNull(),
  type: text("type", { enum: JOB_TYPES }).notNull(), deadline: date("deadline", { mode: "string" }), // the last day to apply; null: open until taken down
  publishedAt: at("published_at"), // first publication; from then on the address stays the same
  createdAt: created(), updatedAt: updated(),
});
/** One row per language that has anything written, as post_text. */
export const jobText = pgTable("job_text", {
  jobId: text("job_id").notNull().references(() => job.id, { onDelete: "cascade" }), lang: text("lang", { enum: ["en", "ka"] }).notNull(),
  title: text("title").notNull(), team: text("team").notNull(), location: text("location").notNull(), description: text("description").notNull(), duties: text("duties").notNull(), requirements: text("requirements").notNull(),
  ready: boolean("ready").notNull(),
}, (t) => [primaryKey({ columns: [t.jobId, t.lang] })]);

/* --- what visitors send --- */
/** One sent form: a CV, a quote request or a quick-contact message. Deleted after the time set in /admin/settings. */
export const submission = pgTable("submission", {
  id: text("id").primaryKey(), kind: text("kind", { enum: ["cv", "quote", "chat"] }).notNull(), lang: text("lang", { enum: ["en", "ka"] }).notNull(),
  name: text("name").notNull(), email: text("email").notNull(), phone: text("phone").notNull(), company: text("company").notNull(), position: text("position").notNull(), message: text("message").notNull(),
  jobId: text("job_id").references(() => job.id, { onDelete: "set null" }), // CVs sent for a vacancy; its name is also kept in `position`
  fileKey: text("file_key"), fileName: text("file_name"), fileSize: integer("file_size"),
  mailedAt: at("mailed_at"), confirmedAt: at("confirmed_at"), // to us; to the applicant (CVs only)
  mailError: text("mail_error"), tries: integer("tries").notNull().default(0), nextTry: at("next_try"), sendingUntil: at("sending_until"), // see deliver() in submissions.ts
  createdAt: created(),
}, (t) => [index("submission_list_idx").on(t.kind, t.createdAt)]);
export const setting = pgTable("setting", { key: text("key").primaryKey(), value: jsonb("value").notNull(), updatedAt: updated() });
