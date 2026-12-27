CREATE TYPE "public"."update_category" AS ENUM('focus', 'notes', 'offerings');
--> statement-breakpoint
CREATE TYPE "public"."update_status" AS ENUM('active', 'inactive');
--> statement-breakpoint
CREATE TABLE "updates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"category" "update_category" NOT NULL,
	"summary" text NOT NULL,
	"body" text NOT NULL,
	"key_points" text[],
	"cta_label" text,
	"cta_url" text,
	"cover_image_url" text,
	"status" "update_status" DEFAULT 'inactive' NOT NULL,
	"published_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_major_update_at" timestamp with time zone,
	CONSTRAINT "updates_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "slug_redirects" (
	"old_slug" text PRIMARY KEY NOT NULL,
	"update_id" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "slug_redirects" ADD CONSTRAINT "slug_redirects_update_id_updates_id_fk" FOREIGN KEY ("update_id") REFERENCES "public"."updates"("id") ON DELETE cascade ON UPDATE no action;
