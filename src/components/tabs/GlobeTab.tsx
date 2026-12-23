"use client";

import { useMemo, useState } from "react";
import { api, type Arc } from "@/lib/client";
import { copy } from "@/lib/copy";
import { usePolling, useWebGL } from "@/lib/hooks";
import { LazyGlobe, type GlobeArc } from "../globe/LazyGlobe";
import { Button } from "../ui";

type SeaData = { drifting: number; arcs: Arc[] };

export function GlobeTab({ onWrite, onSail }: { onWrite: () => void; onSail: () => void }) {
  const [data, setData] = useState<SeaData | null>(null);
  const [offline, setOffline] = useState(false);
  const gl = useWebGL();

  usePolling(() => {
    api<SeaData>("/api/globe").then((data) => { setData(data); setOffline(false); }).catch(() => setOffline(true));
  }, 30_000);

  const arcs: GlobeArc[] = useMemo(
    () =>
      (data?.arcs ?? []).map((a) => ({
        startLat: a.from_lat,
        startLng: a.from_lng,
        endLat: a.to_lat,
        endLng: a.to_lng,
        label: `${a.from_city} → ${a.to_city}`,
      })),
    [data],
  );
  const [count, rest] = copy.sea.drifting(data?.drifting ?? "…");

  return (
    <section>
      <h2 className="panel-title">Across the globe</h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-foam/65">{copy.sea.lead}</p>

      <div className="relative mt-2">
        {gl ? (
          <LazyGlobe arcs={arcs} />
        ) : (
          <ul className="my-6 space-y-1 pb-8 text-sm text-foam/70">
            {(data?.arcs ?? []).slice(0, 12).map((a, i) => (
              <li key={i}>
                {a.from_city} → {a.to_city}
              </li>
            ))}
          </ul>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-2 text-center text-sm text-foam/70">
          {offline ? "Live routes are unavailable." : <><b className="text-lamp tabular-nums">{count}</b>{rest}</>}
          {gl && <div className="mt-1 text-[11px] text-foam/35">{copy.sea.dragHint}</div>}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button onClick={onWrite}>{copy.sea.write}</Button>
        <Button variant="ghost" onClick={onSail}>
          {copy.sea.beach}
        </Button>
      </div>
    </section>
  );
}
