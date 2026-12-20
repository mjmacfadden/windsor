CREATE TABLE "sign_in_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"visitor" text NOT NULL,
	"at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "sign_in_requests_at_idx" ON "sign_in_requests" USING btree ("at");