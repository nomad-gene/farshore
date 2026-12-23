import { useEffect, useRef, useState } from "react";
import { Icon } from "./PixelArt";

// A looping surf sound with slowly changing volume. Audio starts on user input only.
function playSurf() {
  const ctx = new AudioContext();
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 720;
  const gain = ctx.createGain();
  gain.gain.value = 0.07;
  const wave = ctx.createOscillator();
  wave.frequency.value = 0.12;
  const depth = ctx.createGain();
  depth.gain.value = 0.055;
  wave.connect(depth).connect(gain.gain);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
  wave.start();
  return ctx;
}

export function Sound() {
  const audio = useRef<AudioContext | null>(null);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const change = () => {
      if (document.hidden) void audio.current?.suspend();
      else void audio.current?.resume();
    };
    document.addEventListener("visibilitychange", change);
    return () => {
      document.removeEventListener("visibilitychange", change);
      void audio.current?.close();
    };
  }, []);
  return (
    <button className="hud" aria-label="Ocean sounds" aria-pressed={enabled} onClick={() => {
      if (audio.current) {
        void audio.current.close();
        audio.current = null;
      } else audio.current = playSurf();
      setEnabled(Boolean(audio.current));
    }}>
      <Icon name={enabled ? "sound" : "mute"} />
    </button>
  );
}
