// Database tables, defined with Drizzle ORM.
// After changing this file, run `npm run db:generate` to write a new SQL migration into /drizzle.
import {
  pgTable,
  text,
  timestamp,
  integer,
  primaryKey,
  index,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Auth.js tables. Their shape is what @auth/drizzle-adapter expects.
// A row in `users` is created the first time someone signs in: that is
// "account creation". `accounts` links a user to Google, `sessions` keeps them
// signed in, and `verification_tokens` holds the one-time email sign-in links.
// ---------------------------------------------------------------------------

export const users = pgTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

export const accounts = pgTable(
  "accounts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<"oauth" | "oidc" | "email" | "webauthn">().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (t) => [primaryKey({ columns: [t.provider, t.providerAccountId] })],
);

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.identifier, t.token] })],
);

// ---------------------------------------------------------------------------
// Windsor Greetings tables
// ---------------------------------------------------------------------------

// A design a user starred. `designId` is an id from lib/designs.ts.
export const favorites = pgTable(
  "favorites",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    designId: text("design_id").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.designId] })],
);

// A card a signed-in user shared. `id` is the short code in its link: /c/<id>.
export const sentCards = pgTable(
  "sent_cards",
  {
    id: text("id").primaryKey(),
    // Who sent it. Empty once the sender deletes their account: by then the
    // card only lives on in the card boxes of people who saved it.
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    designId: text("design_id").notNull(),
    toName: text("to_name").notNull().default(""),
    fromName: text("from_name").notNull().default(""),
    message: text("message").notNull().default(""),
    // A handwritten note (PNG, card-sized, transparent) shown instead of
    // To / From / message. Stored in Vercel Blob; null for typed cards.
    handwritingUrl: text("handwriting_url"),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
    // Set when the sender deletes a card that someone kept in their card box:
    // it leaves the sender's list and its link stops working, but it stays in
    // those card boxes. It's erased for good once nobody has it saved.
    deletedAt: timestamp("deleted_at", { mode: "date" }),
  },
  (t) => [index("sent_cards_user_idx").on(t.userId, t.createdAt)],
);

export type SentCard = typeof sentCards.$inferSelect;

// A card someone received and kept in their card box. It stays even if the
// sender deletes the card (see `deletedAt` above).
export const savedCards = pgTable(
  "saved_cards",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    cardId: text("card_id")
      .notNull()
      .references(() => sentCards.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.cardId] }), index("saved_cards_user_idx").on(t.userId, t.createdAt)],
);
