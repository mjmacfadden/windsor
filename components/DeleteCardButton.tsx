"use client";
// The trash button in My cards. Asks first, because deleting also breaks the
// link the card was sent with, and it can't be undone. Anyone who kept the
// card in their card box still has it.
import { deleteSentCard } from "@/app/actions";

export default function DeleteCardButton({ id }: { id: string }) {
  return (
    <form
      action={deleteSentCard}
      onSubmit={(e) => {
        if (!window.confirm("Delete this card? It leaves your list and its link stops working. Anyone who saved it to their card box keeps it. This can't be undone.")) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="btn btn-sm btn-outline-danger" aria-label="Delete card" title="Delete card">
        <i className="bi bi-trash" />
      </button>
    </form>
  );
}
