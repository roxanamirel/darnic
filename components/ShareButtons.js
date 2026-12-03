"use client";

import { useSyncExternalStore } from "react";
import CopyButton from "@/components/CopyButton";

export default function ShareButtons({ url, title, t }) {
  // False on the server, so the native share button only appears after hydration on devices that have it.
  const canShare = useSyncExternalStore(
    () => () => {},
    () => typeof navigator.share === "function",
    () => false,
  );
  const text = `${title} ${url}`;

  return (
    <div className="flex flex-wrap gap-2">
      {canShare && (
        <button type="button" onClick={() => navigator.share({ title, url }).catch(() => {})} className="btn">
          {t.share}
        </button>
      )}
      <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener" className="btn-ghost">
        WhatsApp
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener"
        className="btn-ghost"
      >
        Facebook
      </a>
      <CopyButton text={url} label={t.copyLink} doneLabel={t.copied} />
    </div>
  );
}
