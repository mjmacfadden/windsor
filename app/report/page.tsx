// "Report a card", linked from the footer. Signed-in people can report a card
// by pasting its link; reports go to the admin dashboard.
import Link from "next/link";
import { currentUserId } from "@/auth";
import ReportForm from "@/components/ReportForm";

export const metadata = { title: "Report a card · Windsor Greetings" };

export default async function ReportPage({ searchParams }: PageProps<"/report">) {
  const card = (await searchParams).card;
  const link = typeof card === "string" ? card : "";
  const signedIn = !!(await currentUserId());
  const back = link ? `/report?card=${encodeURIComponent(link)}` : "/report";
  return (
    <main className="container py-4">
      <div className="narrow-page" style={{ maxWidth: 480 }}>
        <h1 className="h4">Report a card</h1>
        <p className="small text-muted">
          If a card you received is abusive, threatening or spam, let us know. Open the card, copy its link from the
          address bar, and paste it below. We&rsquo;ll look at it and remove it if it breaks the rules.
        </p>
        {signedIn ? (
          <ReportForm initialLink={link} />
        ) : (
          <p>
            <Link href={`/signin?callbackUrl=${encodeURIComponent(back)}`} className="btn btn-secondary">
              Sign in to report a card
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}
