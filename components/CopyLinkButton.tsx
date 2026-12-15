"use client";
import { useState } from "react";
import { copyText } from "@/lib/clipboard";

export default function CopyLinkButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-sm btn-outline-secondary"
      aria-label="Copy link"
      onClick={async () => {
        if (!(await copyText(window.location.origin + path))) return;
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      <i className={copied ? "bi bi-check2" : "bi bi-link-45deg"} />
    </button>
  );
}
