// /lab/handwriting: a private test page for the handwritten-note idea.
// Not linked from the site, and search engines are asked not to list it.
import type { Metadata } from "next";
import HandwritingLab from "@/components/HandwritingLab";

export const metadata: Metadata = {
  title: "Handwriting test · Windsor Greetings",
  robots: { index: false, follow: false },
};

export default function HandwritingLabPage() {
  return <HandwritingLab />;
}
