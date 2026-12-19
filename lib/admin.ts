// Who can open /admin. Admins are listed by email in the ADMIN_EMAILS setting
// (comma-separated), kept in Vercel rather than in this public code.
import "server-only";
import { notFound } from "next/navigation";
import { auth } from "@/auth";

function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function isAdmin(): Promise<boolean> {
  const email = (await auth())?.user?.email?.toLowerCase();
  return !!email && adminEmails().includes(email);
}

// For admin pages: anyone else gets "not found", so the page doesn't even
// admit to existing.
export async function requireAdminPage(): Promise<void> {
  if (!(await isAdmin())) notFound();
}

// For admin actions.
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) throw new Error("Admins only.");
}
