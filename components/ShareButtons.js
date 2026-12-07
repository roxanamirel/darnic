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
  // Messenger's web send dialog needs a Facebook app id; the app link works without one but only on phones.
  const isPhone = useSyncExternalStore(
    () => () => {},
    () => matchMedia("(pointer: coarse)").matches,
    () => false,
  );
  const tagged = (s) => encodeURIComponent(`${url}?s=${s}`);
  const text = (s) => encodeURIComponent(`${title} ${url}?s=${s}`);

  return (
    <div className="flex flex-wrap gap-2">
      {canShare && (
        <button type="button" onClick={() => navigator.share({ title, url }).catch(() => {})} className="btn">
          {t.share}
        </button>
      )}
      <a href={`https://wa.me/?text=${text("wa")}`} target="_blank" rel="noopener" className="btn-ghost">
        WhatsApp
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${tagged("fb")}`}
        target="_blank"
        rel="noopener"
        className="btn-ghost"
      >
        Facebook
      </a>
      {isPhone && (
        <a href={`fb-messenger://share/?link=${tagged("ms")}`} className="btn-ghost">
          Messenger
        </a>
      )}
      <CopyButton text={url} label={t.copyLink} doneLabel={t.copied} />
    </div>
  );
}
