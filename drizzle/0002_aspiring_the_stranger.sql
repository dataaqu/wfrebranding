CREATE TABLE "setting" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "submission" (
	"id" text PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"lang" text NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"company" text NOT NULL,
	"position" text NOT NULL,
	"message" text NOT NULL,
	"file_key" text,
	"file_name" text,
	"file_size" integer,
	"mailed_at" timestamp with time zone,
	"confirmed_at" timestamp with time zone,
	"mail_error" text,
	"tries" integer DEFAULT 0 NOT NULL,
	"next_try" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "submission_list_idx" ON "submission" USING btree ("kind","created_at");