// Admin: every account, newest first, searchable by email or name.
// Card messages aren't shown here: people's cards stay private unless reported.
import Link from "next/link";
import { auth } from "@/auth";
import { requireAdminPage } from "@/lib/admin";
import { listUsers } from "@/lib/admin-data";
import DeleteUserButton from "@/components/admin/DeleteUserButton";

export const metadata = { title: "Users · Admin · Windsor Greetings" };

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  await requireAdminPage();
  const q = (await searchParams).q;
  const query = typeof q === "string" ? q : "";
  const [people, session] = await Promise.all([listUsers(query), auth()]);

  return (
    <main className="container py-4">
      <div className="admin-page">
        <div className="d-flex justify-content-between align-items-baseline mb-3">
          <h1 className="h4 mb-0">Users</h1>
          <Link href="/admin" className="small">
            <i className="bi bi-arrow-left" /> Dashboard
          </Link>
        </div>
        <form className="d-flex gap-2 mb-3" style={{ maxWidth: 420 }}>
          <input name="q" defaultValue={query} className="form-control form-control-sm" placeholder="Search email or name" />
          <button className="btn btn-sm btn-outline-secondary">Search</button>
        </form>
        <p className="small text-muted">
          {people.length === 200 ? "Showing the newest 200." : `${people.length} ${people.length === 1 ? "account" : "accounts"}.`}
        </p>
        <div className="table-responsive">
          <table className="table table-sm small align-middle">
            <thead>
              <tr>
                <th>Email</th>
                <th>Name</th>
                <th>Signs in with</th>
                <th>Joined</th>
                <th className="text-end">Sent</th>
                <th className="text-end">Card box</th>
                <th className="text-end">Favorites</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {people.map((p) => (
                <tr key={p.id}>
                  <td>{p.email}</td>
                  <td>{p.name}</td>
                  <td>{p.google ? "Google" : "Email link"}</td>
                  <td className="text-nowrap">{p.createdAt.toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "America/Chicago" })}</td>
                  <td className="text-end">{p.sent}</td>
                  <td className="text-end">{p.kept}</td>
                  <td className="text-end">{p.favorites}</td>
                  <td className="text-end">
                    {p.id !== session?.user?.id && <DeleteUserButton userId={p.id} email={p.email ?? ""} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
