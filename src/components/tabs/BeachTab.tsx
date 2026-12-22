"use client";

import { useEffect, useState } from "react";
import { api, errorText, timeAgo, type FoundBottle } from "@/lib/client";
import { copy } from "@/lib/copy";
import { Button, CharCount, ConfirmInline, Notice } from "../ui";

type Pickup = { bottle: FoundBottle | null; pickupsLeft: number };
type Phase = "idle" | "looking" | "empty" | "done";

export function BeachTab({ cityName }: { cityName: string }) {
  const [bottle, setBottle] = useState<FoundBottle | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [doneMsg, setDoneMsg] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Resume a bottle already in hand.
  useEffect(() => {
    api<Pickup>("/api/pickup")
      .then((d) => {
        setBottle(d.bottle);
        setLeft(d.pickupsLeft);
      })
      .catch(() => {});
  }, []);

  async function pickUp() {
    setPhase("looking");
    setError(null);
    try {
      const [d] = await Promise.all([
        api<Pickup>("/api/pickup", { method: "POST" }),
        new Promise((r) => setTimeout(r, 1400)), // let the waves roll in
      ]);
      setLeft(d.pickupsLeft);
      setBottle(d.bottle);
      setPhase(d.bottle ? "idle" : "empty");
    } catch (e) {
      setError(errorText(e));
      setPhase("idle");
    }
  }

  function finish(msg: string) {
    setBottle(null);
    setDoneMsg(msg);
    setPhase("done");
  }

  if (bottle) return <FoundLetter bottle={bottle} onFinish={finish} />;

  const title =
    phase === "looking" ? copy.beach.looking : phase === "empty" ? copy.beach.empty : phase === "done" ? doneMsg : copy.beach.idle(cityName);

  return (
    <section className="py-10 text-center">
      <div className={`text-6xl transition-transform duration-500 ${phase === "looking" ? "bob scale-110" : ""}`} aria-hidden>
        {phase === "looking" ? "🍾" : "🐚"}
      </div>
      <h2 key={title} className="enter mx-auto mt-6 max-w-sm font-letter text-xl">
        {title}
      </h2>
      <p className="mt-2 text-sm text-foam/60">{phase === "empty" ? copy.beach.emptyHint : copy.beach.farFirst}</p>
      <div className="mx-auto max-w-sm">
        <Notice>{error}</Notice>
      </div>
      <Button className="mt-8 px-10" loading={phase === "looking"} disabled={left === 0} onClick={pickUp}>
        {copy.beach.pickUp}
      </Button>
      {left !== null && <p className="mt-3 text-xs text-foam/50">{copy.beach.left(left)}</p>}
      <div className="waves mt-12 h-10 opacity-70" />
    </section>
  );
}

function FoundLetter({ bottle, onFinish }: { bottle: FoundBottle; onFinish: (msg: string) => void }) {
  const [mode, setMode] = useState<"read" | "reply" | "throw">("read");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmReport, setConfirmReport] = useState(false);
  const max = mode === "reply" ? 500 : 100;

  async function act() {
    if (mode === "read") return;
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ sunk: boolean }>(`/api/bottles/${bottle.id}/act`, {
        method: "POST",
        body: mode === "reply" ? { action: "reply", body: text } : { action: "throw", note: text },
      });
      onFinish(mode === "reply" ? copy.beach.sentReply : res.sunk ? copy.beach.sunk : copy.beach.sentThrow);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  async function report() {
    await api("/api/reports", { method: "POST", body: { targetType: "bottle", targetId: bottle.id } }).catch(() => {});
    onFinish(copy.beach.reported);
  }

  return (
    <section>
      <p className="enter mb-3 text-sm text-foam/60">
        {copy.beach.meta(bottle.origin_city, timeAgo(bottle.created_at), bottle.hop_count)}
      </p>
      <article className="paper unfold rounded-2xl p-6">
        <p className="whitespace-pre-wrap text-[17px] leading-8">{bottle.body}</p>
      </article>

      {bottle.trail.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="text-xs text-foam/50">{copy.beach.trailTitle}</p>
          {bottle.trail.map((t, i) => (
            <div key={i} className="enter rounded-xl bg-sea-800/70 px-4 py-2 text-sm" style={{ animationDelay: `${0.4 + i * 0.1}s` }}>
              <span className="text-foam/50">{copy.beach.someoneIn(t.city)} · </span>
              {t.note ?? (t.action === "replied" ? copy.beach.repliedSilently : copy.beach.threwSilently)}
            </div>
          ))}
        </div>
      )}

      {mode === "read" ? (
        <div className="enter mt-5 grid grid-cols-2 gap-3" style={{ animationDelay: "0.5s" }}>
          <Button onClick={() => setMode("reply")}>{copy.beach.reply}</Button>
          <Button variant="ghost" onClick={() => setMode("throw")}>
            {copy.beach.throwBack}
          </Button>
        </div>
      ) : (
        <div key={mode} className="enter mt-5">
          <div className={mode === "reply" ? "paper rounded-2xl p-5" : "rounded-2xl border border-foam/10 bg-sea-800 p-4 focus-within:border-lamp/50"}>
            <textarea
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, max))}
              onKeyDown={(e) => e.key === "Enter" && (e.metaKey || e.ctrlKey) && act()}
              placeholder={mode === "reply" ? copy.beach.replyPlaceholder : copy.beach.notePlaceholder}
              className={`field-sizing-content w-full resize-none bg-transparent leading-7 outline-none focus-visible:outline-none ${mode === "reply" ? "min-h-40" : "min-h-14"}`}
            />
            <div className="text-right">
              <CharCount n={text.length} max={max} />
            </div>
          </div>
          <div className="mt-3 grid grid-cols-[1fr_2fr] gap-3">
            <Button size="md" variant="ghost" onClick={() => setMode("read")}>
              {copy.beach.back}
            </Button>
            <Button size="md" loading={busy} disabled={mode === "reply" && !text.trim()} onClick={act}>
              {busy ? copy.beach.sending : mode === "reply" ? copy.beach.sendReply : copy.beach.sendThrow}
            </Button>
          </div>
        </div>
      )}
      <Notice>{error}</Notice>
      <div className="mt-6">
        <ConfirmInline
          open={confirmReport}
          setOpen={setConfirmReport}
          label={copy.beach.report}
          question={copy.beach.reportConfirm}
          confirmLabel={copy.beach.yes}
          cancelLabel={copy.beach.cancel}
          onConfirm={report}
        />
      </div>
    </section>
  );
}
