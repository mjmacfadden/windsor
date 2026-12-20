// The privacy policy, in plain words. Google requires a link to one before
// "Continue with Google" can be opened to everyone. Keep it true to what the
// site actually stores: update it when that changes.
import Link from "next/link";

export const metadata = { title: "Privacy · Windsor Greetings" };

const CONTACT = "847creative@gmail.com";

export default function PrivacyPage() {
  return (
    <main className="container py-4">
      <article className="narrow-page legal-page">
        <h1 className="h4">Privacy</h1>
        <p className="text-muted small">Last updated December 19, 2026</p>

        <p>
          Windsor Greetings lets you send digital greeting cards. This page says what we keep about you, why, and
          how to have it removed. We don&rsquo;t sell your information, show ads, or use outside tracking or
          analytics tools.
        </p>

        <h2 className="h6">Without an account</h2>
        <p>
          You can make and send cards without signing in. Your favorite designs and an unfinished card are kept
          only in your own browser, not on our servers.
        </p>

        <h2 className="h6">With an account</h2>
        <p>When you sign in, we keep:</p>
        <ul>
          <li>
            <strong>Your email address</strong>, and if you sign in with Google, the name and profile picture
            Google shares. We use them only to sign you in and show you your account.
          </li>
          <li>
            <strong>The cards you send</strong>: the design, the To and From names, your message, and any
            handwritten note. Anyone with a card&rsquo;s link can see it, so only share links with people you
            mean to.
          </li>
          <li>
            <strong>Your favorite designs</strong> and <strong>the cards you save to your card box</strong>.
          </li>
          <li>
            <strong>A sign-in cookie</strong> that keeps you signed in. It&rsquo;s the only cookie we use.
          </li>
        </ul>

        <h2 className="h6">Sign-in emails</h2>
        <p>
          When you ask for a sign-in link, we note the email address and a scrambled code made from your internet
          address (not the address itself) for one day, to stop anyone from flooding people with sign-in emails.
        </p>

        <h2 className="h6">Counting cards</h2>
        <p>
          To see how the site is used, we keep daily totals: how many cards were started, shared and opened that
          day, and with which designs. These are just numbers. They aren&rsquo;t linked to you, your account or
          your device. To tell a first opening from a return visit, your browser keeps a short list of the cards
          it has opened. That list stays on your device and is never sent to us.
        </p>

        <h2 className="h6">Reporting a card</h2>
        <p>
          Reporting a card takes an account. If you <Link href="/report">report a card</Link>, we keep the
          card&rsquo;s link, your reason and note, and your account&rsquo;s email, so we can review the card and
          follow up if we need to. We look at a card&rsquo;s contents
          only when it&rsquo;s reported, and may delete cards that are abusive, threatening or spam.
        </p>

        <h2 className="h6">Cards someone saved</h2>
        <p>
          If you delete a card you sent, it leaves your list and its link stops working. If the person you sent it
          to saved it to their card box, they keep it there.
        </p>

        <h2 className="h6">Services we use</h2>
        <p>
          The site runs on Vercel, which also stores handwritten notes. Accounts and cards are kept in a Neon
          database. Sign-in emails are sent through Resend. Each handles your information only to provide that
          service.
        </p>

        <h2 className="h6">Removing your information</h2>
        <p>
          You can delete any card you sent, or your whole account, from <Link href="/account">My cards</Link>.
          Deleting your account removes your sign-in, favorites, card box and the cards you sent. Cards someone
          saved to their card box stay with them. If you can&rsquo;t sign in, email{" "}
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a> from the address you used and we&rsquo;ll delete it for you.
        </p>

        <h2 className="h6">Questions</h2>
        <p>
          Write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
        </p>
      </article>
    </main>
  );
}
