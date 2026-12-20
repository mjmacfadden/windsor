// Auth.js (next-auth v5) setup: who can sign in, and where accounts are stored.
//
// There is no separate "sign up" step. The first time someone signs in, Auth.js
// creates their row in the `users` table through the Drizzle adapter: that is
// their account. Sessions are stored in the database, too.
//
// Two ways to sign in, each turned on by its environment variables:
//   - Email link: always on. With AUTH_RESEND_KEY set it emails the link through
//     Resend; without it (local development) it prints the link in the terminal.
//   - Google: on when AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET are set.
import NextAuth from "next-auth";
import type { Provider } from "next-auth/providers";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/db";
import { users, accounts, sessions, verificationTokens } from "@/db/schema";

const emailFrom = process.env.AUTH_EMAIL_FROM ?? "Windsor Greetings <onboarding@resend.dev>";

// The emailed link opens a page with a "Sign in" button (/signin/confirm)
// rather than signing in at once. Many workplaces' email security scanners open
// every link in incoming mail; without the button, that alone would sign in,
// and create an account for someone who never asked for one.
function confirmUrl(url: string): string {
  const u = new URL(url);
  return `${u.origin}/signin/confirm?link=${encodeURIComponent(url)}`;
}

const sendWithResend = Resend({ from: emailFrom }).sendVerificationRequest;

const emailProvider = process.env.AUTH_RESEND_KEY
  ? Resend({
      from: emailFrom,
      sendVerificationRequest: (params) => sendWithResend({ ...params, url: confirmUrl(params.url) }),
    })
  : Resend({
      from: emailFrom,
      apiKey: "unused",
      async sendVerificationRequest({ identifier, url }) {
        if (process.env.NODE_ENV === "production") {
          throw new Error("Set AUTH_RESEND_KEY to send sign-in emails in production.");
        }
        console.log(`\n📬 Sign-in link for ${identifier} (dev mode, no email sent):\n${confirmUrl(url)}\n`);
      },
    });

const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
// Someone who first signed in by email link can later use "Continue with Google"
// with the same address and land in the same account (instead of an error).
// Safe with Google, which only hands over addresses it has verified.
const google = Google({ allowDangerousEmailAccountLinking: true });
const providers: Provider[] = googleEnabled ? [emailProvider, google] : [emailProvider];

// Read by the sign-in page to decide which options to show.
export const enabledProviders = {
  google: googleEnabled,
  devEmail: !process.env.AUTH_RESEND_KEY,
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  providers,
  session: { strategy: "database" },
  pages: {
    signIn: "/signin",
    verifyRequest: "/signin/check-email",
    error: "/signin",
  },
  callbacks: {
    // Put the user's id on the session so server code can look up their data.
    session({ session, user }) {
      session.user.id = user.id;
      return session;
    },
  },
});

// Returns the signed-in user's id, or null when nobody is signed in.
export async function currentUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}
