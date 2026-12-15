// Auth.js sends people here after it emails a sign-in link.
import Link from "next/link";
import { enabledProviders } from "@/auth";

export const metadata = { title: "Check your email · Windsor Greetings" };

export default function CheckEmailPage() {
  return (
    <main className="container py-4">
      <div className="narrow-page" style={{ maxWidth: 380 }}>
        <h1 className="h4 mb-3">Check your email</h1>
        <p>We sent you a sign-in link. Open it on this device to finish signing in.</p>
        {enabledProviders.devEmail && (
          <div className="alert alert-secondary small">
            Development mode: no email is sent. The link is printed in the terminal running <code>npm run dev</code>.
          </div>
        )}
        <Link href="/signin" className="small text-muted">Use a different email</Link>
      </div>
    </main>
  );
}
