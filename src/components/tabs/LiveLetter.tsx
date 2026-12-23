"use client";

import { useEffect, useRef, useState } from "react";
import { api, errorText, timeAgo, type FoundBottle, type Pickup } from "@/lib/client";
import { copy } from "@/lib/copy";
import { Button, CharCount, ConfirmInline, Notice } from "../ui";

export function LiveLetter({ held, onChange }: {
  held: FoundBottle | null;
  onChange: () => void;
}) {
  const [initial] = useState(held);
  const request = useRef<Promise<Pickup> | null>(null);
  const [bottle, setBottle] = useState(initial);
  const [message, setMessage] = useState(copy.beach.looking);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initial) return;
    let ignore = false;
    request.current ??= api<Pickup>("/api/pickup", { method: "POST" });
    request.current
      .then((d) => {
        if (ignore) return;
        setBottle(d.bottle);
        if (!d.bottle) setMessage(copy.beach.empty);
      })
      .catch((e) => { if (!ignore) setError(errorText(e)); });
    return () => { ignore = true; };
  }, [initial]);

  if (bottle) return <FoundLetter bottle={bottle} onFinish={(msg) => {
    setBottle(null);
    setMessage(msg);
    onChange();
  }} />;
  return error ? <Notice>{error}</Notice> : <p role="status" className="py-8 text-center font-letter text-xl">{message}</p>;
}

function FoundLetter({ bottle, onFinish }: { bottle: FoundBottle; onFinish: (msg: string) => void }) {
  const [mode, setMode] = useState<"read" | "reply" | "throw">("read");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmReport, setConfirmReport] = useState(false);
  const max = mode === "reply" ? 500 : 100;

  async function act() {
    if (busy || mode === "read" || (mode === "reply" && !text.trim())) return;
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
    if (busy) return;
    setBusy(true);
    try {
      await api("/api/reports", { method: "POST", body: { targetType: "bottle", targetId: bottle.id } });
      onFinish(copy.beach.reported);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <p className="enter mb-3 pr-9 text-sm text-foam/60">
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
            <Button size="md" variant="ghost" disabled={busy} onClick={() => { setText(""); setMode("read"); }}>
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
