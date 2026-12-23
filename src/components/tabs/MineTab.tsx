"use client";

import { useCallback, useMemo, useState } from "react";
import { api, errorText, timeAgo, type MyBottle, type Reply } from "@/lib/client";
import { copy } from "@/lib/copy";
import { usePolling, useWebGL } from "@/lib/hooks";
import { LazyGlobe, type GlobeArc, type GlobePoint } from "../globe/LazyGlobe";
import { ConfirmInline, Notice } from "../ui";

type MeData = { bottles: MyBottle[]; unseenReplies: number };

export function MineTab({ onSeen }: { onSeen: () => void }) {
  const [bottles, setBottles] = useState<MyBottle[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const gl = useWebGL();
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api<MeData>("/api/me")
      .then((d) => {
        setError(null);
        setBottles(d.bottles);
        setOpen((cur) => cur ?? d.bottles[0]?.id ?? null);
        if (d.unseenReplies > 0) {
          api("/api/me", { method: "POST" })
            .then(onSeen)
            .catch(() => {});
        }
      })
      .catch((e) => setError(errorText(e)));
  }, [onSeen]);

  usePolling(load, 30_000);

  if (error) return <Notice>{error}</Notice>;
  if (!bottles) return <p className="py-16 text-center text-sm text-foam/50">{copy.mine.loading}</p>;
  if (bottles.length === 0)
    return (
      <section className="py-16 text-center">
        <div className="bob inline-block text-5xl" aria-hidden>
          <span className="glass block h-[1em] w-[1em]" />
        </div>
        <p className="mt-4 font-letter text-lg">{copy.mine.none}</p>
      </section>
    );

  return (
    <section className="space-y-4">
      {bottles.map((b, i) => (
        <div key={b.id} className="enter" style={{ animationDelay: `${Math.min(i, 6) * 0.05}s` }}>
          <BottleCard b={b} gl={gl} open={open === b.id} onToggle={() => setOpen(open === b.id ? null : b.id)} onChanged={load} />
        </div>
      ))}
    </section>
  );
}

function statusText(b: MyBottle) {
  const s = copy.mine.status;
  if (b.status === "retired") return b.retired_reason === "hidden" ? s.hidden : s.sunk;
  if (b.status === "held") return s.held;
  return b.hop_count === 0 ? s.firstShore : s.nextShore;
}

// Look at the middle of the journey so the whole route stays on the visible side.
function journeyFocus(b: MyBottle) {
  const last = b.hops[b.hops.length - 1];
  if (!last) return { lat: b.origin_lat, lng: b.origin_lng };
  let dLng = last.lng - b.origin_lng;
  if (dLng > 180) dLng -= 360;
  if (dLng < -180) dLng += 360;
  return { lat: (b.origin_lat + last.lat) / 2, lng: b.origin_lng + dLng / 2 };
}

function BottleCard({
  b,
  gl,
  open,
  onToggle,
  onChanged,
}: {
  b: MyBottle;
  gl: boolean;
  open: boolean;
  onToggle: () => void;
  onChanged: () => void;
}) {
  const readers = b.hops.length;
  const unseen = b.replies.some((r) => !r.seen);
  const focus = useMemo(() => journeyFocus(b), [b]);
  const arcs: GlobeArc[] = useMemo(() => {
    const out: GlobeArc[] = [];
    let from = { lat: b.origin_lat, lng: b.origin_lng, city: b.origin_city };
    for (const h of b.hops) {
      out.push({ startLat: from.lat, startLng: from.lng, endLat: h.lat, endLng: h.lng, label: `${from.city} → ${h.city}` });
      from = { lat: h.lat, lng: h.lng, city: h.city };
    }
    return out;
  }, [b]);
  const points: GlobePoint[] = useMemo(
    () => [
      { lat: b.origin_lat, lng: b.origin_lng, color: "#ffffff", label: copy.mine.sentFrom(b.origin_city), size: 0.6 },
      ...b.hops.map((h) => ({
        lat: h.lat,
        lng: h.lng,
        color: h.action === "replied" ? "#7ee0c3" : "#f5c56b",
        label: copy.beach.someoneIn(h.city),
      })),
    ],
    [b],
  );

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-sea-800/60 transition duration-300 ${
        open ? "border-foam/20" : "border-foam/10 hover:-translate-y-0.5 hover:border-foam/25 hover:bg-sea-800/80"
      }`}
    >
      <button onClick={onToggle} aria-expanded={open} className="block w-full p-4 text-left">
        <div className="flex items-center justify-between text-xs text-foam/55">
          <span>
            {b.origin_city} · {timeAgo(b.created_at)}
          </span>
          <span className={`flex items-center gap-2 ${unseen ? "font-bold text-lamp" : ""}`}>
            {unseen && <span className="glow h-2 w-2 rounded-full bg-lamp" aria-hidden />}
            {b.replies.length > 0 ? copy.mine.replies(b.replies.length) : statusText(b)}
            <span className={`text-foam/40 transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden>
              ▾
            </span>
          </span>
        </div>
        <p className={`mt-2 font-letter leading-7 ${open ? "" : "line-clamp-2"}`}>{b.body}</p>
        <div className="mt-3 flex flex-wrap items-center gap-1 text-xs text-foam/70">
          <span className="rounded-full bg-sea-900 px-2 py-1">{b.origin_city}</span>
          {b.hops.map((h, i) => (
            <span key={i} className="flex items-center gap-1">
              <span className="text-foam/30">→</span>
              <span className={`rounded-full px-2 py-1 ${h.action === "replied" ? "bg-emerald-400/20 text-emerald-200" : "bg-sea-900"}`}>{h.city}</span>
            </span>
          ))}
          <span className="ml-auto text-foam/50">{copy.mine.readBy(readers)}</span>
        </div>
      </button>

      {open && (
        <div className="enter border-t border-foam/10 p-4">
          {gl && readers > 0 && <LazyGlobe arcs={arcs} points={points} focus={focus} autoRotate={false} height={300} />}
          {b.replies.length > 0 && <p className="mb-3 text-xs text-foam/50">{statusText(b)}</p>}
          {readers === 0 && (
            <div className="flex items-center gap-3 py-2 text-sm text-foam/55">
              <span className="bob inline-block text-2xl" aria-hidden>
                <span className="glass block h-[1em] w-[1em]" />
              </span>
              {statusText(b)}
            </div>
          )}

          {b.hops.some((h) => h.note) && (
            <div className="space-y-2">
              {b.hops
                .filter((h) => h.note)
                .map((h, i) => (
                  <div key={i} className="rounded-xl bg-sea-900 px-4 py-2 text-sm">
                    <span className="text-foam/50">{copy.beach.someoneIn(h.city)} · </span>
                    {h.note}
                  </div>
                ))}
            </div>
          )}

          {b.replies.length > 0 && (
            <div className="mt-5 space-y-3">
              {b.replies.map((r, i) => (
                <ReplyCard key={r.id} r={r} delay={i * 0.08} onChanged={onChanged} />
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

function ReplyCard({ r, delay, onChanged }: { r: Reply; delay: number; onChanged: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const keeper = r.author_kind === "lighthouse";

  async function report() {
    try {
      await api("/api/reports", { method: "POST", body: { targetType: "reply", targetId: r.id } });
      onChanged();
    } catch (e) {
      setError(errorText(e));
    }
  }

  return (
    <div
      className={`unfold rounded-2xl p-4 ${keeper ? "border border-lamp/40 bg-lamp/10" : "paper"}`}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="mb-2 flex items-center justify-between text-xs opacity-70">
        <span>{keeper ? copy.mine.keeper : copy.mine.from(r.city)}</span>
        <span>{timeAgo(r.arrives_at)}</span>
      </div>
      <p className="whitespace-pre-wrap leading-7">{r.body}</p>
      {!keeper && (
        <div className="mt-2 [&_button]:!text-ink/50">
          <Notice>{error}</Notice>
          <ConfirmInline
            open={confirm}
            setOpen={setConfirm}
            label={copy.mine.report}
            question={copy.mine.reportConfirm}
            confirmLabel={copy.beach.yes}
            cancelLabel={copy.beach.cancel}
            onConfirm={report}
          />
        </div>
      )}
    </div>
  );
}
