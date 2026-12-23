import type { PoolClient } from "pg";
import { tx } from "@/lib/db";
import { getSailor, handle, HttpError, type Sailor } from "@/lib/sailor";
import { RULES } from "@/lib/rules";

type HeldBottle = {
  id: string;
  body: string;
  origin_city: string;
  origin_country: string;
  created_at: string;
  hop_count: number;
};

const columns = "b.id, b.body, b.origin_city, b.origin_country, b.created_at, b.hop_count";
const eligible = `
  b.hidden = false and b.sender_hash <> $1 and b.hop_count < $3
  and ((b.status = 'drifting' and b.arrives_at <= now())
    or (b.status = 'held' and b.held_at <= now() - make_interval(secs => $2)))
  and not exists (select 1 from hops h where h.bottle_id = b.id and h.reader_hash = $1)`;

async function pickup(db: PoolClient, sailor: Sailor, claim: boolean) {
  const { hash, city, tz } = sailor;
  const params = [hash, RULES.holdTimeoutSec, RULES.maxReaders];
  if (claim) {
    // Serialize claims across browser tabs before checking this reader's daily quota.
    await db.query("select pg_advisory_xact_lock(hashtextextended($1, 0))", [hash]);
  }
  const held = await db.query<HeldBottle>(
    `select ${columns} from bottles b
      where b.status = 'held' and b.held_by = $1 and not b.hidden
        and b.held_at > now() - make_interval(secs => $2)`,
    params.slice(0, 2),
  );
  const count = await db.query<{ n: number }>(
    `select count(*)::int as n from hops where reader_hash = $1
      and read_at >= (date_trunc('day', now() at time zone $2) at time zone $2)`,
    [hash, tz],
  );
  let pickupsLeft = Math.max(0, RULES.pickupsPerDay - count.rows[0].n);
  let bottle: HeldBottle | undefined = held.rows[0];
  if (!bottle && !claim) {
    const available = pickupsLeft > 0 && Boolean((await db.query(
      `select 1 from bottles b where ${eligible} limit 1`, params,
    )).rowCount);
    return { bottle: null, available, pickupsLeft };
  }
  if (!bottle) {
    if (!pickupsLeft) throw new HttpError(429, "pickup_limit", "Come back tomorrow for more bottles.");
    const { rows } = await db.query<HeldBottle>(
      `select ${columns} from bottles b where ${eligible}
        order by acos(least(1, greatest(-1,
          sin(radians($4)) * sin(radians(b.origin_lat)) +
          cos(radians($4)) * cos(radians(b.origin_lat)) * cos(radians(b.origin_lng - $5))
        ))) * (0.85 + random() * 0.3) desc
        limit 1 for update of b skip locked`,
      [...params, city.lat, city.lng],
    );
    bottle = rows[0];
    if (!bottle) return { bottle: null, available: false, pickupsLeft };
    await db.query(
      `update bottles set status = 'held', held_by = $2, held_at = now(), hop_count = hop_count + 1
        where id = $1`, [bottle.id, hash],
    );
    await db.query(
      `insert into hops (bottle_id, reader_hash, city, country, lat, lng)
       values ($1, $2, $3, $4, $5, $6)`,
      [bottle.id, hash, city.en, city.countryEn, city.lat, city.lng],
    );
    bottle.hop_count++;
    pickupsLeft--;
  }
  const trail = await db.query(
    `select city, note, action from hops where bottle_id = $1 and action is not null order by read_at`,
    [bottle.id],
  );
  return { bottle: { ...bottle, trail: trail.rows }, available: true, pickupsLeft };
}

function route(claim: boolean) {
  return handle(async (req) => {
    const sailor = getSailor(req);
    return Response.json(await tx((db) => pickup(db, sailor, claim)));
  });
}

export const GET = route(false);
export const POST = route(true);
