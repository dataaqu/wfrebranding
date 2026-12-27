CREATE TABLE "job" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"status" text NOT NULL,
	"type" text NOT NULL,
	"deadline" date,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "job_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "job_text" (
	"job_id" text NOT NULL,
	"lang" text NOT NULL,
	"title" text NOT NULL,
	"team" text NOT NULL,
	"location" text NOT NULL,
	"description" text NOT NULL,
	"duties" text NOT NULL,
	"requirements" text NOT NULL,
	"ready" boolean NOT NULL,
	CONSTRAINT "job_text_job_id_lang_pk" PRIMARY KEY("job_id","lang")
);
--> statement-breakpoint
ALTER TABLE "submission" ADD COLUMN "job_id" text;--> statement-breakpoint
ALTER TABLE "job_text" ADD CONSTRAINT "job_text_job_id_job_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."job"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submission" ADD CONSTRAINT "submission_job_id_job_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."job"("id") ON DELETE set null ON UPDATE no action;