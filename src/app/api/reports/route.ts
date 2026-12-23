import { tx } from "@/lib/db";
import { getSailor, handle, HttpError } from "@/lib/sailor";
import { RULES } from "@/lib/rules";

const UUID_RE = /^[0-9a-f-]{36}$/i;

// Report a bottle you hold or a reply you received. Three reports hide it.
export const POST = handle(async (req) => {
  const sailor = getSailor(req);
  const { targetType, targetId, reason } = (await req.json().catch(() => ({}))) as {
    targetType?: string;
    targetId?: string;
    reason?: string;
  };
  if ((targetType !== "bottle" && targetType !== "reply") || !UUID_RE.test(targetId ?? "")) {
    throw new HttpError(400, "bad_target");
  }

  await tx(async (db) => {
    // You can only report what reached you.
    const allowed =
      targetType === "bottle"
        ? await db.query(`select 1 from hops where bottle_id = $1 and reader_hash = $2`, [targetId, sailor.hash])
        : await db.query(
            `select 1 from replies r join bottles b on b.id = r.bottle_id
              where r.id = $1 and b.sender_hash = $2`,
            [targetId, sailor.hash],
          );
    if (!allowed.rowCount) throw new HttpError(404, "not_found");

    await db.query(
      `insert into reports (target_type, target_id, reporter_hash, reason)
       values ($1, $2, $3, $4) on conflict do nothing`,
      [targetType, targetId, sailor.hash, (reason ?? "").slice(0, 200) || null],
    );
    const { rows } = await db.query<{ n: number }>(
      `select count(*)::int as n from reports where target_type = $1 and target_id = $2`,
      [targetType, targetId],
    );
    // A reporter never sees the bottle again; three reports hide it for everyone.
    if (targetType === "bottle") {
      await db.query(
        `update bottles set status = case when hop_count >= $4 then 'retired' else 'drifting' end,
                retired_reason = case when hop_count >= $4 then 'sunk' end, held_by = null, held_at = null,
                hidden = hidden or $2
          where id = $1 and held_by = $3`,
        [targetId, rows[0].n >= RULES.reportsToHide, sailor.hash, RULES.maxReaders],
      );
      await db.query(`update hops set action = 'threw_back', acted_at = now() where bottle_id = $1 and reader_hash = $2 and action is null`, [targetId, sailor.hash]);
      if (rows[0].n >= RULES.reportsToHide) {
        await db.query(`update bottles set hidden = true, status = 'retired', retired_reason = 'hidden' where id = $1`, [targetId]);
      }
    } else if (rows[0].n >= 1) {
      // A reply only reaches one person, so their report hides it.
      await db.query(`update replies set hidden = true where id = $1`, [targetId]);
    }
  });

  return Response.json({ ok: true });
});
