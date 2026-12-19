"use client";
// Deletes a card by its link, from the dashboard. With `link` set (a report),
// it's a single "Delete card" button; otherwise a box to paste a link into.
import { useActionState } from "react";
import { removeCard, type AdminState } from "@/app/admin/actions";

export default function RemoveCardForm({ link, reportId }: { link?: string; reportId?: number }) {
  const [state, submit, pending] = useActionState<AdminState, FormData>(removeCard, {});
  return (
    <form
      action={submit}
      onSubmit={(e) => {
        if (!window.confirm("Delete this card for everyone, card boxes included? This can't be undone.")) e.preventDefault();
      }}
    >
      {reportId && <input type="hidden" name="reportId" value={reportId} />}
      {link ? (
        <input type="hidden" name="link" value={link} />
      ) : (
        <input name="link" required className="form-control form-control-sm mb-2" placeholder="Paste a card link" />
      )}
      <button className="btn btn-sm btn-outline-danger" disabled={pending}>
        {pending ? "Deleting…" : "Delete card"}
      </button>
      {state.message && <p className="small text-success mt-2 mb-0">{state.message}</p>}
      {state.error && <p className="small text-danger mt-2 mb-0">{state.error}</p>}
    </form>
  );
}
