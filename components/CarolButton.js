"use client";

import { useRef, useState } from "react";

const SRC =
  "https://upload.wikimedia.org/wikipedia/commons/8/8a/Jingle_Bells_%28Calm%29_%28ISRC_USUAN1100188%29.mp3";

export default function CarolButton({ t }) {
  const [playing, setPlaying] = useState(false);
  const audio = useRef(null);

  function toggle() {
    if (playing) audio.current.pause();
    else audio.current.play().catch(() => setPlaying(false));
    setPlaying(!playing);
  }

  return (
    <>
      <audio ref={audio} src={SRC} loop preload="none" />
      <button
        type="button"
        onClick={toggle}
        aria-pressed={playing}
        className="btn fixed right-4 bottom-4 z-50 shadow-lg"
      >
        {playing ? `■ ${t.stopMusic}` : `♪ ${t.playMusic}`}
      </button>
      {/* CC BY 3.0 requires this credit. */}
      <p className="text-xs text-muted">
        {t.musicCredit} „Jingle Bells (Calm)”, Kevin MacLeod (incompetech.com),{" "}
        <a href="https://creativecommons.org/licenses/by/3.0/" className="link" target="_blank" rel="noopener">
          CC BY 3.0
        </a>
      </p>
    </>
  );
}
