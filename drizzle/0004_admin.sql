CREATE TABLE "card_stats" (
	"day" date NOT NULL,
	"kind" text NOT NULL,
	"design_id" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "card_stats_day_kind_design_id_pk" PRIMARY KEY("day","kind","design_id")
);
--> statement-breakpoint
CREATE TABLE "reports" (
	"id" serial PRIMARY KEY NOT NULL,
	"card_link" text NOT NULL,
	"card_id" text,
	"reason" text NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"resolved_at" timestamp
);
--> statement-breakpoint
CREATE INDEX "reports_status_idx" ON "reports" USING btree ("status","created_at");