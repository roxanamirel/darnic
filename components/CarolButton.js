"use client";

import { useEffect, useRef, useState } from "react";

const SRC =
  "https://upload.wikimedia.org/wikipedia/commons/8/8a/Jingle_Bells_%28Calm%29_%28ISRC_USUAN1100188%29.mp3";
const FIRST_INTERACTION = ["click", "keydown"];

export default function CarolButton({ t }) {
  const [playing, setPlaying] = useState(false);
  const audio = useRef(null);

  // Browsers block sound until the visitor interacts, so this starts on load where allowed, else on the first click or key.
  useEffect(() => {
    const a = audio.current;
    const stopWaiting = () => FIRST_INTERACTION.forEach((e) => document.removeEventListener(e, start));
    function start() {
      stopWaiting();
      a.play().catch(() => {});
    }
    FIRST_INTERACTION.forEach((e) => document.addEventListener(e, start));
    a.play().then(stopWaiting, () => {});
    return () => {
      stopWaiting();
      a.pause();
    };
  }, []);

  const toggle = () => (audio.current.paused ? audio.current.play().catch(() => {}) : audio.current.pause());

  return (
    <>
      <audio ref={audio} src={SRC} loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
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
