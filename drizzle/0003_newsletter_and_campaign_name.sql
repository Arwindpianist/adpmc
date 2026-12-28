ALTER TYPE "public"."subscriber_source" ADD VALUE IF NOT EXISTS 'newsletter_page';
--> statement-breakpoint
ALTER TABLE "subscribers" ADD COLUMN IF NOT EXISTS "ref" text;
--> statement-breakpoint
ALTER TABLE "email_campaigns" ADD COLUMN IF NOT EXISTS "name" text;
