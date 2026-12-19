// Shared by the Report a card page and the admin dashboard.

export const REPORT_REASONS = ["Inappropriate or offensive", "Harassment or threats", "Spam or scam", "Other"];

// Works out which card a pasted link points to: a stored card (/c/<id>) or a
// long link card (/?…&imageId=…), with the long card's text. Null if it isn't
// a Windsor Greetings card link.
export function parseCardLink(
  link: string,
): { cardId: string } | { cardId: null; designId: string; to: string; from: string; message: string } | null {
  let url: URL;
  try {
    url = new URL(link.trim(), "https://windsorgreetings.com");
  } catch {
    return null;
  }
  if (!/(^|\.)windsorgreetings\.com$|^localhost$/.test(url.hostname)) return null;
  const stored = url.pathname.match(/^\/c\/([a-z0-9]+)\/?$/);
  if (stored) return { cardId: stored[1] };
  const p = url.searchParams;
  if (url.pathname === "/" && p.get("imageId")) {
    return { cardId: null, designId: p.get("imageId")!, to: p.get("to") ?? "", from: p.get("from") ?? "", message: p.get("message") ?? "" };
  }
  return null;
}
