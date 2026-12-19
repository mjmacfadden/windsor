"use client";
import { useActionState } from "react";
import { reportCard, type ReportState } from "@/app/actions";
import { REPORT_REASONS } from "@/lib/report";

export default function ReportForm({ initialLink }: { initialLink: string }) {
  const [state, submit, pending] = useActionState<ReportState, FormData>(reportCard, { ok: false });

  if (state.ok) {
    return (
      <div className="alert alert-success small">
        Thanks. Your report was sent, and we&rsquo;ll take a look.
      </div>
    );
  }
  return (
    <form action={submit}>
      <label htmlFor="link" className="form-label small">Card link</label>
      <input id="link" name="link" required className="form-control mb-3" defaultValue={initialLink} placeholder="https://windsorgreetings.com/c/…" />

      <label htmlFor="reason" className="form-label small">What&rsquo;s wrong?</label>
      <select id="reason" name="reason" required className="form-select mb-3" defaultValue="">
        <option value="" disabled>Pick one</option>
        {REPORT_REASONS.map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>

      <label htmlFor="note" className="form-label small">
        Anything else? <span className="text-muted">(optional)</span>
      </label>
      <textarea id="note" name="note" rows={3} maxLength={2000} className="form-control mb-3" />

      <label htmlFor="email" className="form-label small">
        Your email, if you&rsquo;d like a reply <span className="text-muted">(optional)</span>
      </label>
      <input id="email" name="email" type="email" maxLength={200} className="form-control mb-3" autoComplete="email" />

      {state.error && <p className="small text-danger">{state.error}</p>}
      <button className="btn btn-secondary" disabled={pending}>
        {pending ? "Sending…" : "Send report"}
      </button>
    </form>
  );
}
