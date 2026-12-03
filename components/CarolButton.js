"use client";

import { useEffect, useRef, useState } from "react";

const HZ = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };
const VERSE = "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5";
// Jingle Bells chorus (1857, public domain), synthesized so there is no audio file to license.
const MELODY = `${VERSE} E1 D1 D1 E1 D2 G2 ${VERSE} G1 G1 F1 D1 C4`
  .split(" ")
  .map((note) => [HZ[note[0]], Number(note.slice(1))]);
const BEAT = 0.28;

function playOnce(ctx) {
  let t = ctx.currentTime + 0.05;
  for (const [hz, beats] of MELODY) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + Math.max(beats * BEAT, 0.4));
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + Math.max(beats * BEAT, 0.4));
    t += beats * BEAT;
  }
  return t - ctx.currentTime;
}

export default function CarolButton({ t }) {
  const [playing, setPlaying] = useState(false);
  const ctx = useRef(null);
  useEffect(() => () => ctx.current?.close(), []);

  function toggle() {
    if (ctx.current) {
      ctx.current.close();
      ctx.current = null;
      setPlaying(false);
      return;
    }
    const audio = new AudioContext();
    ctx.current = audio;
    const loop = () => {
      if (ctx.current !== audio) return;
      setTimeout(loop, (playOnce(audio) + 0.6) * 1000);
    };
    loop();
    setPlaying(true);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      className="btn fixed right-4 bottom-4 z-50 shadow-lg"
    >
      {playing ? `■ ${t.stopMusic}` : `♪ ${t.playMusic}`}
    </button>
  );
}
