// The root layout wraps every page: fonts, global CSS, and the header.
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Poppins, Limelight } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.min.css";
import "./globals.css";
import { auth } from "@/auth";

// next/font downloads the fonts at build time and serves them from your own site.
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-poppins",
});
const limelight = Limelight({ subsets: ["latin"], weight: "400", variable: "--font-limelight" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "https://windsorgreetings.com"),
  title: "Windsor Greetings",
  openGraph: {
    title: "Windsor Greetings - Hand Crafted Digital Greeting Cards",
    description: "Turn cherished moments into digital keepsakes.",
    siteName: "Windsor",
    type: "website",
    locale: "en_US",
    images: ["/img/og_image.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${poppins.variable} ${limelight.variable}`}>
      {/* suppressHydrationWarning: browser extensions (e.g. ColorZilla) add attributes to <body> before React loads. */}
      <body id="top" suppressHydrationWarning>
        <header className="container-fluid site-header">
          <div className="row">
            <div className="col pt-3">
              {/* A plain link, not <Link>: it reloads the page, so the logo always starts a new card. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/">
                <Image
                  src="/img/windsor_logo.png"
                  alt="Windsor Greetings"
                  width={314}
                  height={203}
                  className="windsor_logo"
                  style={{ height: "auto" }}
                  priority
                />
              </a>
            </div>
          </div>
          <AccountLink />
        </header>
        {children}
        <footer className="site-footer">
          <Link href="/privacy">Privacy</Link>
          <span aria-hidden="true">·</span>
          <Link href="/report">Report a card</Link>
        </footer>
      </body>
    </html>
  );
}

// A Server Component: it runs on the server, so it can read the session directly.
async function AccountLink() {
  const session = await auth();
  if (!session?.user) {
    return (
      <Link href="/signin" className="account-link">
        <i className="bi bi-person" /> Sign in
      </Link>
    );
  }
  return (
    <Link href="/account" className="account-link">
      <i className="bi bi-person-check" /> My cards
    </Link>
  );
}
