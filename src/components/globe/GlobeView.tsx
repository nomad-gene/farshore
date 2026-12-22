"use client";

import { useEffect, useRef, useState } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";

export type GlobeArc = { startLat: number; startLng: number; endLat: number; endLng: number; label?: string };
export type GlobePoint = { lat: number; lng: number; color: string; label: string; size?: number };

const ARC = ["rgba(245,197,107,0.12)", "rgba(245,197,107,0.95)"];
const ARC_HOT = ["rgba(255,236,190,0.5)", "rgba(255,244,214,1)"];

// Loaded only through LazyGlobe (next/dynamic, ssr: false).
export default function GlobeView({
  arcs,
  points = [],
  focus,
  autoRotate = true,
  height = 420,
}: {
  arcs: GlobeArc[];
  points?: GlobePoint[];
  focus?: { lat: number; lng: number };
  autoRotate?: boolean;
  height?: number;
}) {
  const ref = useRef<GlobeMethods | undefined>(undefined);
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [hot, setHot] = useState<GlobeArc | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const g = ref.current;
    if (!g) return;
    const c = g.controls();
    c.autoRotate = autoRotate && !hot;
    c.autoRotateSpeed = 0.35;
    c.enableZoom = false;
  }, [autoRotate, hot, width]);

  useEffect(() => {
    if (focus && ref.current) ref.current.pointOfView({ lat: focus.lat, lng: focus.lng, altitude: 2.6 }, 1200);
  }, [focus, width]);

  return (
    <div
      ref={wrap}
      style={{ height }}
      className={`w-full min-w-0 overflow-hidden ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
      onPointerDown={() => setDragging(true)}
      onPointerUp={() => setDragging(false)}
      onPointerLeave={() => setDragging(false)}
    >
      {width > 0 && (
        <Globe
          ref={ref}
          width={width}
          height={height}
          backgroundColor="rgba(0,0,0,0)"
          globeImageUrl="/globe/earth-night.jpg"
          atmosphereColor="#6fb6ff"
          arcsData={arcs.slice(0, 200)}
          arcStartLat="startLat"
          arcStartLng="startLng"
          arcEndLat="endLat"
          arcEndLng="endLng"
          arcColor={(a: object) => (a === hot ? ARC_HOT : ARC)}
          arcStroke={(a: object) => (a === hot ? 1.4 : 0.6)}
          arcLabel={(a: object) => {
            const l = (a as GlobeArc).label;
            return l ? `<div style="font:12px system-ui;padding:4px 8px;border-radius:8px;background:#07111fcc;color:#e8f1f8">${l}</div>` : "";
          }}
          onArcHover={(a: object | null) => setHot((a as GlobeArc) ?? null)}
          arcDashLength={0.4}
          arcDashGap={0.25}
          arcDashAnimateTime={2600}
          pointsData={points}
          pointLat="lat"
          pointLng="lng"
          pointColor="color"
          pointLabel={(p: object) =>
            `<div style="font:12px system-ui;padding:4px 8px;border-radius:8px;background:#07111fcc;color:#e8f1f8">${(p as GlobePoint).label}</div>`
          }
          pointRadius={(p: object) => (p as GlobePoint).size ?? 0.45}
          pointAltitude={0.01}
        />
      )}
    </div>
  );
}
