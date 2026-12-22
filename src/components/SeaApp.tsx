"use client";

import { useCallback, useState } from "react";
import { CITIES, resolveCity } from "@/lib/cities";
import { api, sailorTz, setSailorTz } from "@/lib/client";
import { copy } from "@/lib/copy";
import { useHydrated, usePolling } from "@/lib/hooks";
import { BeachTab } from "./tabs/BeachTab";
import { MineTab } from "./tabs/MineTab";
import { SeaTab } from "./tabs/SeaTab";
import { WriteTab } from "./tabs/WriteTab";

type Tab = "sea" | "write" | "beach" | "mine";

const TABS: { key: Tab; icon: string }[] = [
  { key: "sea", icon: "🌊" },
  { key: "write", icon: "✉️" },
  { key: "beach", icon: "🐚" },
  { key: "mine", icon: "🍾" },
];

export default function SeaApp() {
  const hydrated = useHydrated();
  const [tab, setTab] = useState<Tab>("sea");
  const [tzOverride, setTz] = useState<string | null>(null);
  const [unseen, setUnseen] = useState(0);
  const tz = tzOverride ?? (hydrated ? sailorTz() : null);

  usePolling(
    () => {
      api<{ unseenReplies: number }>("/api/me")
        .then((d) => setUnseen(d.unseenReplies))
        .catch(() => {});
    },
    30_000,
    Boolean(tz),
  );
  const clearUnseen = useCallback(() => setUnseen(0), []);

  if (!tz) return null;
  const city = resolveCity(tz);
  const activeIndex = TABS.findIndex((t) => t.key === tab);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-4 pb-28">
      <header className="flex items-center justify-between gap-3 py-5">
        <button onClick={() => setTab("sea")} className="group text-left">
          <div className="font-letter text-xl font-bold tracking-tight transition-colors group-hover:text-lamp">{copy.brand}</div>
          <div className="text-xs text-foam/50">{copy.tagline}</div>
        </button>
        <label className="flex min-w-0 items-center gap-2 text-xs text-foam/60">
          <span className="hidden sm:inline">{copy.myShore}</span>
          <select
            aria-label={copy.myShore}
            value={city.tz}
            onChange={(e) => {
              setSailorTz(e.target.value);
              setTz(e.target.value);
            }}
            className="max-w-44 truncate rounded-full border border-foam/15 bg-sea-800 px-3 py-1.5 text-foam transition hover:border-foam/40"
          >
            {CITIES.map((c) => (
              <option key={c.tz} value={c.tz}>
                {c.en}, {c.countryEn}
              </option>
            ))}
          </select>
        </label>
      </header>

      <main key={tab} className="enter min-w-0 flex-1">
        {tab === "sea" && <SeaTab onWrite={() => setTab("write")} onBeach={() => setTab("beach")} />}
        {tab === "write" && <WriteTab inKorea={city.tz === "Asia/Seoul"} onDone={() => setTab("mine")} />}
        {tab === "beach" && <BeachTab cityName={city.en} />}
        {tab === "mine" && <MineTab onSeen={clearUnseen} />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-foam/10 bg-sea-950/85 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="relative mx-auto grid max-w-2xl grid-cols-4">
          <span
            aria-hidden
            className="absolute top-0 h-0.5 w-1/4 bg-lamp transition-transform duration-300 ease-out"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />
          {TABS.map(({ key, icon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                onClick={() => setTab(key)}
                aria-current={active ? "page" : undefined}
                className={`group relative flex flex-col items-center gap-0.5 py-3 text-xs transition-colors ${
                  active ? "text-lamp" : "text-foam/55 hover:text-foam"
                }`}
              >
                <span className={`text-lg transition-transform duration-200 group-hover:-translate-y-0.5 group-active:scale-90 ${active ? "scale-110" : ""}`} aria-hidden>
                  {icon}
                </span>
                {copy.nav[key]}
                {key === "mine" && unseen > 0 && (
                  <span className="glow absolute right-[28%] top-2 rounded-full bg-lamp px-1.5 text-[10px] font-bold text-sea-950">{unseen}</span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
