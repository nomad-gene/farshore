import { query } from "@/lib/db";
import { RULES } from "@/lib/rules";
import { handle } from "@/lib/sailor";

// Public, anonymous sea overview for the main globe: how many bottles are drifting,
// and up to 200 journeys (origin city → reader city) from the last 24 hours.
export const GET = handle(async () => {
  const [{ rows: count }, { rows: arcs }] = await Promise.all([
    query<{ n: number }>(`select count(*)::int as n from bottles where hidden = false
      and (status = 'drifting' or (status = 'held' and
        (hop_count < $1 or held_at > now() - make_interval(secs => $2))))`,
      [RULES.maxReaders, RULES.holdTimeoutSec]),
    query<{ from_lat: number; from_lng: number; to_lat: number; to_lng: number; from_city: string; to_city: string }>(
      `select b.origin_lat as from_lat, b.origin_lng as from_lng, h.lat as to_lat, h.lng as to_lng,
              b.origin_city as from_city, h.city as to_city
         from hops h join bottles b on b.id = h.bottle_id
        where h.read_at > now() - interval '24 hours' and b.hidden = false
        order by h.read_at desc
        limit 200`,
    ),
  ]);
  return Response.json(
    { drifting: count[0].n, arcs },
    { headers: { "cache-control": "public, max-age=20" } },
  );
});
