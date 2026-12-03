"use client";

import { useState } from "react";

export default function CopyButton({ text, label, doneLabel }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button type="button" onClick={copy} className="btn-ghost" aria-live="polite">
      {copied ? doneLabel : label}
    </button>
  );
}
