"use client";

import { useEffect, useState } from "react";
import { api, errorText } from "@/lib/client";
import { copy } from "@/lib/copy";
import { Button, CharCount, Notice } from "../ui";

const MAX = 500;

export function WriteTab({ inKorea, onDone }: { inKorea: boolean; onDone: () => void }) {
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [care, setCare] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!sent) return;
    const timer = setTimeout(onDone, 2600);
    return () => clearTimeout(timer);
  }, [sent, onDone]);

  async function send(careAcknowledged = false) {
    if (!body.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ needsCare?: boolean }>("/api/bottles", { method: "POST", body: { body, careAcknowledged } });
      if (res.needsCare) {
        setCare(true);
        return;
      }
      setCare(false);
      setSent(true);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <section className="grid place-items-center py-24 text-center">
        <div className="drift-away text-6xl" aria-hidden>
          <span className="glass block h-16 w-16" />
        </div>
        <p className="enter mt-6 font-letter text-xl">{copy.write.sentTitle}</p>
        <p className="enter mt-2 max-w-xs text-sm text-foam/60">{copy.write.sentBody}</p>
      </section>
    );
  }

  return (
    <section>
      <h2 className="panel-title">Write a letter</h2>
      <div className="paper rounded-2xl p-5 transition-shadow focus-within:shadow-[0_0_0_2px_rgba(245,197,107,0.6),0_20px_60px_-20px_rgba(0,0,0,0.6)]">
        <textarea
          autoFocus
          value={body}
          onChange={(e) => setBody(e.target.value.slice(0, MAX))}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send();
          }}
          placeholder={copy.write.placeholder}
          className="field-sizing-content min-h-64 w-full resize-none bg-transparent text-[17px] leading-8 outline-none focus-visible:outline-none"
        />
        <div className="mt-2 flex items-center justify-between text-xs text-ink/45">
          <span className="hidden sm:inline">{copy.write.shortcut}</span>
          <CharCount n={body.length} max={MAX} />
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-foam/50">{copy.write.hint}</p>
      <Notice>{error}</Notice>
      <Button className="mt-4 w-full" loading={busy} disabled={!body.trim()} onClick={() => send()}>
        {busy ? copy.write.sending : copy.write.send}
      </Button>

      {care && <CareSheet inKorea={inKorea} busy={busy} onSendAnyway={() => send(true)} onClose={() => setCare(false)} />}
    </section>
  );
}

function CareSheet({
  inKorea,
  busy,
  onSendAnyway,
  onClose,
}: {
  inKorea: boolean;
  busy: boolean;
  onSendAnyway: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-end bg-black/60 backdrop-blur-sm sm:place-items-center"
      role="dialog"
      aria-modal
      aria-labelledby="care-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="enter w-full max-w-md rounded-t-3xl border border-foam/10 bg-sea-800 p-6 sm:rounded-3xl">
        <div className="text-3xl" aria-hidden>
          🕯️
        </div>
        <h2 id="care-title" className="mt-3 font-letter text-xl">
          {copy.care.title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-foam/75">{copy.care.body}</p>
        <ul className="mt-4 space-y-2 text-sm">
          {inKorea && (
            <li>
              <a href="tel:109" className="flex items-center justify-between rounded-xl bg-sea-900 px-4 py-3 transition hover:bg-sea-700">
                <span>{copy.care.korea}</span>
                <b className="text-lamp">109</b>
              </a>
            </li>
          )}
          <li>
            <a
              href="https://findahelpline.com"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-3 rounded-xl bg-sea-900 px-4 py-3 transition hover:bg-sea-700"
            >
              <span>{copy.care.world}</span>
              <b className="shrink-0 text-lamp">findahelpline.com ↗</b>
            </a>
          </li>
        </ul>
        <div className="mt-6 grid gap-2">
          <Button size="md" onClick={onClose}>
            {copy.care.back}
          </Button>
          <Button size="md" variant="ghost" loading={busy} onClick={onSendAnyway}>
            {copy.care.anyway}
          </Button>
        </div>
      </div>
    </div>
  );
}
