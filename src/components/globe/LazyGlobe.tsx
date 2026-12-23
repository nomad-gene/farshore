"use client";

import dynamic from "next/dynamic";
import { copy } from "@/lib/copy";

export type { GlobeArc, GlobePoint } from "./GlobeView";

// globe.gl needs WebGL and window, so it never renders on the server.
export const LazyGlobe = dynamic(() => import("./GlobeView"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full min-h-[300px] place-items-center text-sm text-foam/50">
      <span className="bob glass inline-block h-10 w-10" aria-hidden />
      <span className="mt-2">{copy.sea.loadingGlobe}</span>
    </div>
  ),
});
