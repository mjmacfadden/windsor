// The admin dashboard: /admin. Only emails listed in ADMIN_EMAILS can open it;
// everyone else gets "not found".
import Link from "next/link";
import { requireAdminPage } from "@/lib/admin";
import { dailySignups, dailyStats, designTotals, firstCountedDay, openReports, overview } from "@/lib/admin-data";
import { designs, getDesign, storeDate, thumbUrl } from "@/lib/designs";
import { parseCardLink } from "@/lib/report";
import { dismissReport } from "./actions";
import DailyChart, { type Day } from "@/components/admin/DailyChart";
import RemoveCardForm from "@/components/admin/RemoveCardForm";

export const metadata = { title: "Admin · Windsor Greetings" };

const DAYS = 30;

function lastDays(n: number): string[] {
  const today = new Date(`${storeDate()}T12:00:00Z`);
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - (n - 1 - i));
    return d.toISOString().slice(0, 10);
  });
}

export default async function AdminPage() {
  await requireAdminPage();
  const days = lastDays(DAYS);
  const [stats, daily, signups, since, totals, reports] = await Promise.all([
    overview(),
    dailyStats(days[0]),
    dailySignups(days[days.length - 7]),
    firstCountedDay(),
    designTotals(),
    openReports(),
  ]);

  const series: Day[] = days.map((day) => ({ day, made: 0, shared: 0, read: 0, reader: 0 }));
  for (const r of daily) {
    const d = series.find((s) => s.day === r.day);
    if (d) d[r.kind] = r.n;
  }
  const newThisWeek = signups.reduce((sum, s) => sum + s.n, 0);

  const ranked = designs
    .map((d) => ({ design: d, t: totals.get(d.id) ?? { made: 0, shared: 0, read: 0, reader: 0, sent: 0, saved: 0 } }))
    .map((r) => ({ ...r, score: r.t.shared + r.t.sent + r.t.saved }))
    .sort((a, b) => b.score - a.score || Number(b.design.id) - Number(a.design.id));
  const unused = ranked.filter((r) => r.score === 0 && r.t.read === 0).length;

  return (
    <main className="container py-4">
      <div className="admin-page">
        <div className="d-flex justify-content-between align-items-baseline mb-3">
          <h1 className="h4 mb-0">Admin</h1>
          <Link href="/admin/users" className="small">
            Users <i className="bi bi-arrow-right" />
          </Link>
        </div>

        <div className="stat-tiles">
          <Stat label="Registered users" value={stats.users} note={`${newThisWeek} new this week`} />
          <Stat label="Cards shared with an account" value={stats.storedCards} />
          <Stat label="Card box saves" value={stats.cardBoxSaves} />
          <Stat label="Open reports" value={stats.openReports} alert={stats.openReports > 0} />
        </div>

        <section className="admin-section">
          <h2 className="h6">Cards per day</h2>
          <p className="small text-muted">
            Last {DAYS} days.{" "}
            {since ? `Counting started ${since}; earlier days are blank.` : "Nothing counted yet: counts start once this is live."} Counts
            include cards sent from long links, so &ldquo;shared&rdquo; here is higher than the account total above.
            &ldquo;Read&rdquo; counts every opening; &ldquo;readers&rdquo; counts each device once per card, so the gap
            between them is people coming back to a card. Readers started counting later than reads.
          </p>
          <DailyChart days={series} />
        </section>

        <section className="admin-section" id="reports">
          <h2 className="h6">Reports</h2>
          {reports.length === 0 ? (
            <p className="small text-muted">No open reports.</p>
          ) : (
            reports.map(({ report, card }) => {
              const link = parseCardLink(report.cardLink);
              const text = card ?? (link && link.cardId === null ? { designId: link.designId, toName: link.to, fromName: link.from, message: link.message, handwritingUrl: null } : null);
              const design = text ? getDesign(text.designId) : undefined;
              return (
                <div className="report" key={report.id}>
                  {design && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumbUrl(design)} alt="" />
                  )}
                  <div className="report-body">
                    <p className="mb-1">
                      <strong>{report.reason}</strong>{" "}
                      <span className="text-muted small">{report.createdAt.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Chicago" })}</span>
                    </p>
                    {report.note && <p className="small mb-1">&ldquo;{report.note}&rdquo;</p>}
                    {report.email && (
                      <p className="small mb-1">
                        Reply to <a href={`mailto:${report.email}`}>{report.email}</a>
                      </p>
                    )}
                    {text ? (
                      <p className="small text-muted mb-1">
                        {text.handwritingUrl ? "Handwritten note" : `To ${text.toName || "—"} · From ${text.fromName || "—"} · “${text.message || "no message"}”`}
                      </p>
                    ) : (
                      <p className="small text-muted mb-1">That card is already gone.</p>
                    )}
                    <p className="small mb-2">
                      <a href={report.cardLink} target="_blank" rel="noreferrer">
                        Open the card
                      </a>
                    </p>
                    <div className="d-flex gap-2">
                      <RemoveCardForm link={report.cardLink} reportId={report.id} />
                      <form action={dismissReport}>
                        <input type="hidden" name="reportId" value={report.id} />
                        <button className="btn btn-sm btn-outline-secondary">Dismiss</button>
                      </form>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </section>

        <section className="admin-section">
          <h2 className="h6">Delete a card</h2>
          <p className="small text-muted">
            Paste any card link. A /c/… card is deleted everywhere, card boxes included. A long link card can&rsquo;t be
            deleted (it lives in its link), but any copies saved to card boxes are.
          </p>
          <div style={{ maxWidth: 420 }}>
            <RemoveCardForm />
          </div>
        </section>

        <section className="admin-section">
          <h2 className="h6">Popular designs</h2>
          <p className="small text-muted">
            Ranked by shared + sent with an account + saved. {unused} of {designs.length} designs haven&rsquo;t been used yet.
          </p>
          <table className="table table-sm small align-middle design-table">
            <thead>
              <tr>
                <th>Design</th>
                <th className="text-end">Shared</th>
                <th className="text-end">Read</th>
                <th className="text-end">Readers</th>
                <th className="text-end">Sent with account</th>
                <th className="text-end">Saved</th>
              </tr>
            </thead>
            <tbody>
              {ranked.slice(0, 15).map(({ design, t }) => (
                <tr key={design.id}>
                  <td>
                    <Link href={`/?imageId=${design.id}`} className="design-cell">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={thumbUrl(design)} alt="" />
                      {design.name}
                    </Link>
                  </td>
                  <td className="text-end">{t.shared}</td>
                  <td className="text-end">{t.read}</td>
                  <td className="text-end">{t.reader}</td>
                  <td className="text-end">{t.sent}</td>
                  <td className="text-end">{t.saved}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  );
}

function Stat({ label, value, note, alert }: { label: string; value: number; note?: string; alert?: boolean }) {
  return (
    <div className={`stat-tile ${alert ? "alert-tile" : ""}`}>
      <p className="stat-value">{value.toLocaleString("en-US")}</p>
      <p className="stat-label">{label}</p>
      {note && <p className="stat-note">{note}</p>}
    </div>
  );
}
