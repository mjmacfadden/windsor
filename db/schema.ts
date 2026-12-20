// Database tables, defined with Drizzle ORM.
// After changing this file, run `npm run db:generate` to write a new SQL migration into /drizzle.
import {
  pgTable,
  text,
  timestamp,
  integer,
  primaryKey,
  index,
  date,
  serial,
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

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

// Anonymous daily totals for the admin graph: how many cards were made (someone
// started writing one), shared, and read (opened by whoever received it), per
// design. Only counts: nothing about who did it.
export const cardStats = pgTable(
  "card_stats",
  {
    day: date("day", { mode: "string" }).notNull(), // US Central, "YYYY-MM-DD"
    // "read" is every opening; "reader" only a device's first opening of that card.
    kind: text("kind").$type<"made" | "shared" | "read" | "reader">().notNull(),
    designId: text("design_id").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.day, t.kind, t.designId] })],
);

// Each sign-in email we send, kept a day so one address or one visitor can't
// request a flood of them (bots fill sign-in forms with strangers' addresses).
// `visitor` is a one-way hash of the IP address, not the address itself.
export const signInRequests = pgTable(
  "sign_in_requests",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    visitor: text("visitor").notNull(),
    at: timestamp("at", { mode: "date" }).defaultNow().notNull(),
  },
  (t) => [index("sign_in_requests_at_idx").on(t.at)],
);

// A card someone reported from the "Report a card" page. `cardId` is set when
// the link was a stored card (/c/<id>); a long link card has only `cardLink`.
export const reports = pgTable(
  "reports",
  {
    id: serial("id").primaryKey(),
    cardLink: text("card_link").notNull(),
    cardId: text("card_id"),
    reason: text("reason").notNull(),
    note: text("note").notNull().default(""),
    // The reporter's account email, filled in automatically (reporting needs an
    // account), so an admin can follow up if they choose.
    email: text("email").notNull().default(""),
    // "open" until an admin deletes the card or dismisses the report.
    status: text("status").$type<"open" | "removed" | "dismissed">().notNull().default("open"),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
    resolvedAt: timestamp("resolved_at", { mode: "date" }),
  },
  (t) => [index("reports_status_idx").on(t.status, t.createdAt)],
);
