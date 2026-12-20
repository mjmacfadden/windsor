// Sign in, which is also how an account is created: the first sign-in makes one.
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, enabledProviders } from "@/auth";
import { signInWithEmail, signInWithGoogle } from "@/app/actions";
import { TRAP_FIELD } from "@/lib/sign-in-guard";

export const metadata = { title: "Sign in · Windsor Greetings" };

const errorText: Record<string, string> = {
  Verification: "That sign-in link has expired or was already used. Ask for a new one.",
  OAuthAccountNotLinked: "That email already has an account. Sign in with the email link instead.",
  TooMany: "Too many sign-in emails were asked for. Wait an hour and try again, or continue with Google.",
};

export default async function SignInPage({ searchParams }: PageProps<"/signin">) {
  if ((await auth())?.user) redirect("/account");
  const sp = await searchParams;
  const error = typeof sp.error === "string" ? sp.error : null;
  // Where to go after signing in. Auth.js passes it as a full URL; keep only the path.
  const callback = typeof sp.callbackUrl === "string" ? new URL(sp.callbackUrl, "http://x") : null;
  const next = callback ? callback.pathname + callback.search : "/";

  return (
    <main className="container py-4">
      <div className="narrow-page" style={{ maxWidth: 380 }}>
        <h1 className="h4 mb-3">Sign in or create an account</h1>

        <p className="text-muted small">
          With an account, the cards you share get short links and are saved in My cards, and your favorite designs follow you to every device.
        </p>
        {error && <div className="alert alert-warning small">{errorText[error] ?? "Something went wrong signing in. Try again."}</div>}

        {enabledProviders.google && (
          <form action={signInWithGoogle} className="mb-3">
            <input type="hidden" name="next" value={next} />
            <button className="btn btn-outline-secondary w-100">
              <i className="bi bi-google" /> Continue with Google
            </button>
          </form>
        )}

        <form action={signInWithEmail}>
          <input type="hidden" name="next" value={next} />
          {/* A trap for bots: hidden from people (and screen readers), so only a bot fills it in. */}
          <div className="trap-field" aria-hidden="true">
            <label htmlFor={TRAP_FIELD}>Website</label>
            <input id={TRAP_FIELD} name={TRAP_FIELD} type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <label htmlFor="email" className="form-label small">Email</label>
          <input id="email" name="email" type="email" required className="form-control mb-2" placeholder="you@example.com" autoComplete="email" />
          <button className="btn btn-secondary w-100">Email me a sign-in link</button>
        </form>
        <p className="small text-muted mt-3">
          <Link href="/privacy">How we handle your information</Link>
        </p>
      </div>
    </main>
  );
}
