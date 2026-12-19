ALTER TABLE "sent_cards" DROP CONSTRAINT "sent_cards_user_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "sent_cards" ALTER COLUMN "user_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "sent_cards" ADD CONSTRAINT "sent_cards_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;