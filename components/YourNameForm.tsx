"use client";
// "Your name" on My cards: what new cards start with on the From line.
import { useActionState, useState } from "react";
import { setYourName } from "@/app/actions";

export default function YourNameForm({ name }: { name: string }) {
  const [value, setValue] = useState(name);
  const [saved, save, pending] = useActionState(async (_: string, formData: FormData) => {
    await setYourName(formData);
    return String(formData.get("name") ?? "").trim();
  }, name);
  const changed = value.trim() !== saved;

  return (
    <form action={save} className="your-name">
      <label htmlFor="your-name" className="form-label small mb-1">
        Your name <span className="text-muted">(fills in &ldquo;From&rdquo; on new cards)</span>
      </label>
      <div className="d-flex gap-2">
        <input
          id="your-name"
          name="name"
          className="form-control form-control-sm"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={100}
          placeholder="e.g. Aunt Rose"
          autoComplete="name"
        />
        <button className="btn btn-sm btn-outline-secondary" disabled={pending || !changed}>
          {pending ? "Saving…" : !changed && saved ? "Saved" : "Save"}
        </button>
      </div>
    </form>
  );
}
