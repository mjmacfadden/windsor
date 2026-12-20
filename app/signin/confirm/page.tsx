// Where a sign-in email's link lands. Signing in takes a click on the button:
// email security scanners open links but don't press buttons, so they can't
// sign in (or create an account) in someone's name.
import Link from "next/link";

export const metadata = { title: "Sign in · Windsor Greetings", robots: { index: false } };

export default async function ConfirmSignInPage({ searchParams }: PageProps<"/signin/confirm">) {
  const raw = (await searchParams).link;
  let link: URL | null = null;
  try {
    link = typeof raw === "string" ? new URL(raw) : null;
  } catch {
    link = null;
  }
  // Only Auth.js's own email callback on this site.
  const ok = link && link.pathname === "/api/auth/callback/resend" && link.searchParams.get("token");

  return (
    <main className="container py-4">
      <div className="narrow-page" style={{ maxWidth: 380 }}>
        {ok ? (
          <>
            <h1 className="h4 mb-3">Sign in to Windsor Greetings</h1>
            <p className="small text-muted">{link!.searchParams.get("email")}</p>
            <form method="get" action={link!.pathname}>
              {[...link!.searchParams].map(([name, value]) => (
                <input key={name} type="hidden" name={name} value={value} />
              ))}
              <button className="btn btn-secondary w-100">Sign in</button>
            </form>
          </>
        ) : (
          <>
            <h1 className="h4 mb-3">That link didn&rsquo;t work</h1>
            <p className="small">
              <Link href="/signin">Ask for a new sign-in link</Link>
            </p>
          </>
        )}
      </div>
    </main>
  );
}
