CREATE TABLE "media" (
	"id" text PRIMARY KEY NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "post" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"status" text NOT NULL,
	"date" date NOT NULL,
	"cover_id" text,
	"share_id" text,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "post_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "post_old_slug" (
	"slug" text PRIMARY KEY NOT NULL,
	"post_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "post_text" (
	"post_id" text NOT NULL,
	"lang" text NOT NULL,
	"title" text NOT NULL,
	"excerpt" text NOT NULL,
	"tag" text NOT NULL,
	"body" jsonb NOT NULL,
	"cover_alt" text NOT NULL,
	"seo_title" text NOT NULL,
	"seo_description" text NOT NULL,
	"ready" boolean NOT NULL,
	CONSTRAINT "post_text_post_id_lang_pk" PRIMARY KEY("post_id","lang")
);
--> statement-breakpoint
ALTER TABLE "post" ADD CONSTRAINT "post_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "post" ADD CONSTRAINT "post_share_id_media_id_fk" FOREIGN KEY ("share_id") REFERENCES "public"."media"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "post_old_slug" ADD CONSTRAINT "post_old_slug_post_id_post_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."post"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "post_text" ADD CONSTRAINT "post_text_post_id_post_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."post"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "post_list_idx" ON "post" USING btree ("status","date");