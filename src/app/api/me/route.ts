import { query } from "@/lib/db";
import { getSailor, handle } from "@/lib/sailor";
import { RULES } from "@/lib/rules";
import { keeperReply } from "@/lib/ai";

type MyBottle = {
  id: string;
  body: string;
  lang: string;
  origin_city: string;
  origin_lat: number;
  origin_lng: number;
  status: string;
  retired_reason: string | null;
  hop_count: number;
  created_at: string;
};

// The lighthouse keeper answers bottles that met five readers, or waited long enough,
// with no human reply. Done lazily here instead of with a scheduler.
async function lighthousePass(senderHash: string) {
  // Timeouts on the last shore must finish the journey even without a reply.
  await query(
    `update bottles set status = case when hop_count >= $2 then 'retired' else 'drifting' end,
        retired_reason = case when hop_count >= $2 then 'sunk' end, held_by = null, held_at = null
      where sender_hash = $1 and status = 'held'
        and held_at <= now() - make_interval(secs => $3)`,
    [senderHash, RULES.maxReaders, RULES.holdTimeoutSec],
  );
  const { rows } = await query<{ id: string; body: string; lang: string }>(
    `select b.id, b.body, b.lang from bottles b
      where b.sender_hash = $1 and b.lighthouse_replied = false and b.hidden = false
        and b.status <> 'held'
        and (b.hop_count >= $2 or b.created_at <= now() - make_interval(secs => $3))
        and not exists (select 1 from replies r where r.bottle_id = b.id and r.author_kind = 'human')
      limit 3`,
    [senderHash, RULES.maxReaders, RULES.lighthouseAfterSec],
  );
  for (const b of rows) {
    // Claim first so two tabs don't both ask the model.
    const claim = await query(`update bottles set lighthouse_replied = true where id = $1 and lighthouse_replied = false`, [b.id]);
    if (!claim.rowCount) continue;
    const text = await keeperReply(b.body, b.lang);
    await query(
      `insert into replies (bottle_id, author_kind, city, body, arrives_at)
       values ($1, 'lighthouse', 'the lighthouse', $2, now())`,
      [b.id, text],
    );
  }
}

export const GET = handle(async (req) => {
  const sailor = getSailor(req);
  await lighthousePass(sailor.hash).catch((err) => console.error("lighthouse pass failed", err));

  const { rows: bottles } = await query<MyBottle>(
    `select id, body, lang, origin_city, origin_lat, origin_lng, status, retired_reason, hop_count, created_at
       from bottles where sender_hash = $1 order by created_at desc limit 50`,
    [sailor.hash],
  );
  const ids = bottles.map((b) => b.id);

  const [{ rows: hops }, { rows: replies }] = await Promise.all([
    query<{ bottle_id: string; city: string; country: string; lat: number; lng: number; action: string | null; note: string | null; read_at: string }>(
      `select bottle_id, city, country, lat, lng, action, note, read_at
         from hops where bottle_id = any($1::uuid[]) order by read_at`,
      [ids],
    ),
    query<{ id: string; bottle_id: string; author_kind: string; city: string | null; body: string; arrives_at: string; seen: boolean }>(
      `select id, bottle_id, author_kind, city, body, arrives_at, seen
         from replies
        where bottle_id = any($1::uuid[]) and hidden = false and arrives_at <= now()
        order by arrives_at`,
      [ids],
    ),
  ]);

  const result = bottles.map((b) => ({
    ...b,
    hops: hops.filter((h) => h.bottle_id === b.id),
    replies: replies.filter((r) => r.bottle_id === b.id),
  }));
  const unseen = replies.filter((r) => !r.seen).length;

  return Response.json({ city: sailor.city, bottles: result, unseenReplies: unseen });
});

// Mark replies as seen.
export const POST = handle(async (req) => {
  const sailor = getSailor(req);
  await query(
    `update replies r set seen = true from bottles b
      where b.id = r.bottle_id and b.sender_hash = $1 and r.arrives_at <= now() and r.seen = false`,
    [sailor.hash],
  );
  return Response.json({ ok: true });
});
