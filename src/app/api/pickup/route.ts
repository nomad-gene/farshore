import { query, tx } from "@/lib/db";
import { getSailor, handle, HttpError } from "@/lib/sailor";
import { RULES } from "@/lib/rules";

type HeldBottle = {
  id: string;
  body: string;
  origin_city: string;
  origin_country: string;
  created_at: string;
  hop_count: number;
  is_lighthouse: boolean;
};

async function withTrail(bottle: HeldBottle) {
  const { rows } = await query<{ city: string; note: string | null; action: string | null }>(
    `select city, note, action from hops
      where bottle_id = $1 and action is not null
      order by read_at`,
    [bottle.id],
  );
  return { ...bottle, trail: rows };
}

const HELD_COLS = `b.id, b.body, b.origin_city, b.origin_country, b.created_at, b.hop_count, b.is_lighthouse`;

// The bottle this sailor is holding right now, if any.
export const GET = handle(async (req) => {
  const sailor = getSailor(req);
  const { rows } = await query<HeldBottle>(
    `select ${HELD_COLS} from bottles b
      where b.status = 'held' and b.held_by = $1
        and b.held_at > now() - make_interval(secs => $2)`,
    [sailor.hash, RULES.holdTimeoutSec],
  );
  const left = await pickupsLeft(sailor.hash, sailor.tz);
  return Response.json({ bottle: rows[0] ? await withTrail(rows[0]) : null, pickupsLeft: left });
});

async function pickupsLeft(hash: string, tz: string) {
  const { rows } = await query<{ n: number }>(
    `select count(*)::int as n from hops
      where reader_hash = $1
        and read_at >= (date_trunc('day', now() at time zone $2) at time zone $2)`,
    [hash, tz],
  );
  return Math.max(0, RULES.pickupsPerDay - rows[0].n);
}

// Pick up a new bottle: the farthest one that has washed ashore.
export const POST = handle(async (req) => {
  const sailor = getSailor(req);
  const c = sailor.city;

  const held = await query<HeldBottle>(
    `select ${HELD_COLS} from bottles b
      where b.status = 'held' and b.held_by = $1
        and b.held_at > now() - make_interval(secs => $2)`,
    [sailor.hash, RULES.holdTimeoutSec],
  );
  if (held.rows[0]) {
    return Response.json({ bottle: await withTrail(held.rows[0]), pickupsLeft: await pickupsLeft(sailor.hash, sailor.tz) });
  }

  if ((await pickupsLeft(sailor.hash, sailor.tz)) <= 0) {
    throw new HttpError(429, "pickup_limit", `You've picked up all ${RULES.pickupsPerDay} bottles for today. Come back to the beach tomorrow.`);
  }

  const bottle = await tx(async (db) => {
    const { rows } = await db.query<HeldBottle>(
      `select ${HELD_COLS} from bottles b
        where b.hidden = false
          and b.sender_hash <> $1
          and ((b.status = 'drifting' and b.arrives_at <= now())
            or (b.status = 'held' and b.held_at <= now() - make_interval(secs => $4)))
          and not exists (select 1 from hops h where h.bottle_id = b.id and h.reader_hash = $1)
        order by
          -- great-circle distance from the reader, with a little jitter so it isn't always the same bottle
          acos(least(1, greatest(-1,
            sin(radians($2)) * sin(radians(b.origin_lat)) +
            cos(radians($2)) * cos(radians(b.origin_lat)) * cos(radians(b.origin_lng - $3))
          ))) * (0.85 + random() * 0.3) desc
        limit 1
        for update of b skip locked`,
      [sailor.hash, c.lat, c.lng, RULES.holdTimeoutSec],
    );
    const b = rows[0];
    if (!b) return null;
    await db.query(
      `update bottles set status = 'held', held_by = $2, held_at = now(), hop_count = hop_count + 1
        where id = $1`,
      [b.id, sailor.hash],
    );
    await db.query(
      `insert into hops (bottle_id, reader_hash, city, country, lat, lng)
       values ($1, $2, $3, $4, $5, $6)`,
      [b.id, sailor.hash, c.en, c.countryEn, c.lat, c.lng],
    );
    return { ...b, hop_count: b.hop_count + 1 };
  });

  if (!bottle) return Response.json({ bottle: null, pickupsLeft: await pickupsLeft(sailor.hash, sailor.tz) });
  return Response.json({ bottle: await withTrail(bottle), pickupsLeft: await pickupsLeft(sailor.hash, sailor.tz) });
});
