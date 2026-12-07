"use client";

import { useEffect } from "react";
import { recordView } from "@/app/actions";

// ?s= is set by our share links; WhatsApp and Messenger send no referrer.
const TAGS = { wa: "whatsapp", fb: "facebook", ms: "messenger" };

function sourceOf(url) {
  const tag = TAGS[url.searchParams.get("s")];
  if (tag) return tag;
  const referrer = document.referrer;
  if (/facebook\.com|fb\.me/.test(referrer)) return "facebook";
  if (/google\./.test(referrer)) return "google";
  return "other";
}

export default function ViewTracker({ slug }) {
  useEffect(() => {
    const url = new URL(location.href);
    const source = sourceOf(url);
    // Before the action: when it finishes, Next restores the URL it started with.
    if (url.searchParams.has("s")) {
      url.searchParams.delete("s");
      history.replaceState(history.state, "", url);
    }
    recordView(slug, source).catch(() => {});
  }, [slug]);
  return null;
}
