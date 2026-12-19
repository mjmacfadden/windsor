"use client";
import { adminDeleteUser } from "@/app/admin/actions";

export default function DeleteUserButton({ userId, email }: { userId: string; email: string }) {
  return (
    <form
      action={adminDeleteUser}
      onSubmit={(e) => {
        if (!window.confirm(`Delete the account ${email}? Their cards go too, except ones someone saved to a card box. This can't be undone.`)) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="userId" value={userId} />
      <button className="btn btn-sm btn-link text-danger p-0" aria-label={`Delete ${email}`} title="Delete account">
        <i className="bi bi-trash" />
      </button>
    </form>
  );
}
