"use client";
// "Delete my account" at the bottom of My cards. The first press only opens a
// box that says what will happen; the second one deletes.
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { deleteAccount } from "@/app/actions";

export default function DeleteAccountButton() {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button type="button" className="btn btn-sm btn-link text-danger px-0" onClick={() => setOpen(true)}>
        Delete my account
      </button>
    );
  }
  return (
    <form action={deleteAccount} className="delete-account">
      <p className="mb-2">
        <strong>Delete your account?</strong>
      </p>
      <ul className="small mb-3">
        <li>Your sign-in, favorite designs and card box are deleted.</li>
        <li>Cards you sent are deleted and their links stop working.</li>
        <li>Anyone who saved one of your cards to their card box keeps it.</li>
      </ul>
      <p className="small mb-3">This can&rsquo;t be undone.</p>
      <ConfirmButton />
      <button type="button" className="btn btn-sm btn-link text-secondary ms-2" onClick={() => setOpen(false)}>
        Cancel
      </button>
    </form>
  );
}

function ConfirmButton() {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-sm btn-danger" disabled={pending}>
      {pending ? "Deleting…" : "Yes, delete my account"}
    </button>
  );
}
