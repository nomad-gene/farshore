"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CITIES, resolveCity } from "@/lib/cities";
import { api, sailorTz, setSailorTz, type Pickup } from "@/lib/client";
import { copy } from "@/lib/copy";
import { useHydrated, usePolling } from "@/lib/hooks";
import { deck, postcards, readStamps, type Postcard } from "@/lib/voyage";
import { LiveLetter } from "./tabs/LiveLetter";
import { MineTab } from "./tabs/MineTab";
import { GlobeTab } from "./tabs/GlobeTab";
import { WriteTab } from "./tabs/WriteTab";
import { Challenge, Passport } from "./voyage/Postcards";
import { Ocean } from "./voyage/Ocean";
import { DockIcon, Icon } from "./voyage/PixelArt";
import { Sound } from "./voyage/Sound";
import "./voyage/voyage.css";

const tabs = ["sail", "write", "globe", "mine"] as const;
type Panel = Exclude<typeof tabs[number], "sail"> | "help" | "passport" | "live" | Postcard;
const stampKey = "farshore.stamps";

export default function SeaApp() {
  const hydrated = useHydrated();
  const [tzOverride, setTz] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [pickup, setPickup] = useState<Pickup | null>(null);
  const [offline, setOffline] = useState(false);
  const [unseen, setUnseen] = useState(0);
  const [earned, setEarned] = useState<string[] | null>(null);
  const stamps = earned ?? (hydrated ? readStamps(localStorage.getItem(stampKey)) : []);
  const sailButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const city = resolveCity(tzOverride ?? (hydrated ? sailorTz() : null));
  const clearUnseen = useCallback(() => setUnseen(0), []);
  const showMine = useCallback(() => setPanel("mine"), []);
  const close = () => setPanel(null);

  const refresh = useCallback(() => {
    api<Pickup>("/api/pickup").then((result) => {
      setPickup(result);
      setOffline(false);
    }).catch(() => setOffline(true));
  }, []);
  usePolling(refresh, 20_000, hydrated && !panel);
  usePolling(() => {
    api<{ unseenReplies: number }>("/api/me")
      .then((d) => setUnseen(d.unseenReplies))
      .catch(() => {});
  }, 30_000, hydrated && panel !== "mine");

  useEffect(() => {
    const el = dialog.current!;
    if (panel) {
      el.showModal();
      el.scrollTop = 0;
    } else el.close();
  }, [panel]);

  const live = pickup?.bottle ? "Resume" : pickup?.available ? "Live mail" : null;
  const name = typeof panel === "object" && panel ? "challenge" : panel;

  return (
    <div className="voyage">
      <header className="hud-row">
        <label className="hud location">
          <Icon name="pin" />
          <span>{city.en}</span>
          <span className="chevron" aria-hidden />
          <select
            aria-label={copy.myShore}
            value={city.tz}
            onChange={(e) => {
              setSailorTz(e.target.value);
              setTz(e.target.value);
              refresh();
            }}
          >
            {CITIES.map((c) => <option key={c.tz} value={c.tz}>{c.en}, {c.countryEn}</option>)}
          </select>
        </label>
        <button className="hud counter" aria-label={`Passport, ${stamps.length} of ${postcards.length} stamps`} onClick={() => setPanel("passport")}>
          <Icon name="passport"/>{stamps.length} / {postcards.length}
        </button>
        <Sound />
        <button className="hud" aria-label="How to play" onClick={() => setPanel("help")}><Icon name="help" /></button>
      </header>
      <Ocean complete={stamps.length === postcards.length} sailButton={sailButton} active={!panel} live={live} onFind={(index) => {
        setPanel((current) => current ?? deck(stamps, Boolean(live))[index]);
      }} />
      <nav className="dock" aria-label="Main">
        {tabs.map((tab) => (
          <button key={tab} aria-current={(panel ?? "sail") === tab ? "page" : undefined}
            onClick={() => tab === "sail" ? sailButton.current?.click() : setPanel(tab)}>
            <DockIcon name={tab} />{copy.nav[tab]}
            {tab === "mine" && unseen > 0 && <span className="badge">{unseen}</span>}
          </button>
        ))}
      </nav>
      <dialog ref={dialog} className="panel" aria-label={name ? copy.nav[name] : undefined}
        onCancel={close} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className="panel-inner">
          <button className="dismiss" aria-label="Close" onClick={close}><Icon name="close" /></button>
          {panel === "globe" && <GlobeTab onWrite={() => setPanel("write")} onSail={close} />}
          {panel === "write" && <WriteTab inKorea={city.tz === "Asia/Seoul"} onDone={showMine} />}
          {panel === "live" && <LiveLetter held={pickup?.bottle ?? null} onChange={refresh} />}
          {panel === "mine" && <><h2 className="panel-title">My bottles</h2><MineTab onSeen={clearUnseen} /></>}
          {panel === "passport" && <Passport stamps={stamps} onPlay={setPanel} />}
          {panel && typeof panel === "object" && <Challenge card={panel}
            collected={stamps.includes(panel.city)} complete={stamps.length === postcards.length}
            onClose={close} onWrite={() => setPanel("write")}
            onStamp={() => {
              const next = [...new Set([...stamps, panel.city])];
              localStorage.setItem(stampKey, JSON.stringify(next));
              setEarned(next);
            }} />}
          {panel === "help" && <>
            <p className="kicker">Farshore</p>
            <h2 className="panel-title">How to play</h2>
            <div className="space-y-4 leading-relaxed text-foam/85">
              <p>Tap the water to sail. Select a glowing bottle with a tap, a click, or the arrow keys and Enter. Sail takes you to a practice bottle.</p>
              <p><b className="text-lamp">Practice bottles</b> carry fictional letters. Guess their cities to fill your passport. Try again as often as you like.</p>
              <p><b className="text-lamp">Live mail</b> appears on the left when a real letter reaches you. Write back or pass it on. Only the writer sees your reply.</p>
              <p>Use Write to send an anonymous letter from {city.en}. Follow its journey in My bottles on this browser.</p>
              <p className="text-sm text-lamp">{offline ? "Live mail is offline. Practice bottles still work."
                : pickup ? copy.beach.left(pickup.pickupsLeft) + " · Live mail only" : "Checking for live mail…"}</p>
            </div>
          </>}
        </div>
      </dialog>
    </div>
  );
}
