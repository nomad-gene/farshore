import { useEffect, useRef, useState, type RefObject } from "react";
import { Icon, Title } from "./PixelArt";

const bottles = [
  { x: 22, y: 63, color: "mint" },
  { x: 71, y: 58, color: "gold" },
  { x: 61, y: 78, color: "rose" },
];
const start = { x: 45, y: 70 };
type Point = typeof start;

export function Ocean({ active, live, onFind, sailButton, complete }: {
  complete: boolean;
  sailButton: RefObject<HTMLButtonElement | null>;
  active: boolean;
  live: string | null;
  onFind: (index: number) => void;
}) {
  const [position, setPosition] = useState(start);
  const [target, setTarget] = useState<number | null>(null);
  const [left, setLeft] = useState(false);
  const [duration, setDuration] = useState(0);
  const ocean = useRef<HTMLElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!active) return;
    function selectBottle(event: KeyboardEvent) {
      if (event.target instanceof HTMLSelectElement || event.ctrlKey || event.metaKey || event.altKey) return;
      const step = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1 :
        ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 0;
      if (!step || !ocean.current) return;
      event.preventDefault();
      const targets = Array.from(ocean.current.querySelectorAll("button"));
      const i = targets.findIndex((button) => button === document.activeElement);
      targets[i < 0 ? 0 : (i + step + targets.length) % targets.length].focus();
    }
    window.addEventListener("keydown", selectBottle);
    return () => window.removeEventListener("keydown", selectBottle);
  }, [active]);

  function sail(to: Point, index: number | null) {
    if (!active || target !== null) return;
    clearTimeout(timer.current);
    const distance = Math.hypot(to.x - position.x, to.y - position.y);
    const ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : Math.min(1200, 240 + distance * 16);
    setDuration(ms);
    setTarget(index);
    setLeft(to.x < position.x);
    setPosition(to);
    timer.current = window.setTimeout(() => {
      setTarget(null);
      setDuration(0);
      if (index !== null) onFind(index);
    }, ms);
  }

  return (
    <main className="ocean" ref={ocean}>
      <div className="heading">
        <h1><span className="sr-only">Farshore</span><Title /></h1>
        <p>Find a bottle. Discover its shore.</p>
      </div>
      <div className="water" aria-hidden onClick={(e) => {
        const rect = e.currentTarget.parentElement!.getBoundingClientRect();
        sail({
          x: Math.max(10, Math.min(90, (e.clientX - rect.left) / rect.width * 100)),
          y: Math.max(57, Math.min(79, (e.clientY - rect.top) / rect.height * 100)),
        }, null);
      }}/>
      {bottles.map(({ x, y, color }, i) => {
        const label = i === 0 ? live : null;
        return (
          <button ref={i === 1 ? sailButton : undefined} key={color} className={`bottle ${color}`} style={{ left: x + "%", top: y + "%" }}
            onClick={(e) => {
              const rect = e.currentTarget;
              const { clientHeight, clientWidth } = ocean.current!;
              const offset = Math.min(19, Math.max(9, 7000 / clientWidth));
              sail({ x: rect.offsetLeft * 100 / clientWidth + (x > 50 ? -offset : offset), y: rect.offsetTop * 100 / clientHeight + 1 }, i);
            }}
            aria-label={label ?? `Open practice bottle ${i+1}`} aria-busy={target === i}>
            {label && <span className="live-tag">{label}</span>}
            <span className="glass" aria-hidden />
            <Icon name="star" /><Icon name="star" />
            <span className="ripple" />
          </button>
        );
      })}
      <div className="boat" aria-hidden style={{
        left: position.x + "%", top: position.y + "%", transitionDuration: duration + "ms",
      }}>
        <div className={left ? "port" : ""}><span /></div>
        {complete && <div className="constellation"><Icon name="star" /><Icon name="star" /><Icon name="star" /></div>}
        {duration > 0 && <i className="wake" />}
      </div>
      <p className="controls" role="status">
        {target !== null ? "Sailing to the bottle…" : "Tap a bottle to open it, or the water to sail"}
      </p>
    </main>
  );
}
