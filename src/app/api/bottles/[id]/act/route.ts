import { tx } from "@/lib/db";
import { getSailor, handle, HttpError } from "@/lib/sailor";
import { RULES, waveSeconds } from "@/lib/rules";
import { reviewLetter } from "@/lib/ai";

const UUID_RE = /^[0-9a-f-]{36}$/i;

// Reply to the bottle you hold, or throw it back with a short note.
// Either way the bottle goes back to sea until it has met five readers.
export const POST = handle(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const sailor = getSailor(req);
  const { id } = await ctx.params;
  if (!UUID_RE.test(id)) throw new HttpError(404, "not_found");

  const input = (await req.json().catch(() => ({}))) as { action?: string; body?: string; note?: string };
  const action = input.action === "reply" ? "replied" : input.action === "throw" ? "threw_back" : null;
  if (!action) throw new HttpError(400, "bad_action");

  const body = (input.body ?? "").trim();
  const note = (input.note ?? "").trim() || null;
  if (action === "replied") {
    if (!body) throw new HttpError(400, "empty", "Write your reply first.");
    if (body.length > RULES.maxBody) throw new HttpError(400, "too_long", `Replies can be up to ${RULES.maxBody} characters.`);
  }
  if (note && note.length > RULES.maxNote) throw new HttpError(400, "too_long", `Notes can be up to ${RULES.maxNote} characters.`);

  const toReview = [body, note].filter(Boolean).join("\n");
  if (toReview) {
    const review = await reviewLetter(toReview);
    if (review.verdict === "block") {
      throw new HttpError(
        422,
        `blocked_${review.reason ?? "abuse"}`,
        review.reason === "personal_info"
          ? "Replies can't carry personal details."
          : "Some words here could hurt the writer. Please soften them.",
      );
    }
  }

  const result = await tx(async (db) => {
    const { rows } = await db.query<{ hop_count: number }>(
      `select hop_count from bottles
        where id = $1 and status = 'held' and held_by = $2 and not hidden
          and held_at > now() - make_interval(secs => $3)
        for update`,
      [id, sailor.hash, RULES.holdTimeoutSec],
    );
    if (!rows[0]) throw new HttpError(409, "not_holding", "This bottle has already drifted back to sea.");

    await db.query(
      `update hops set action = $3, note = $4, acted_at = now()
        where bottle_id = $1 and reader_hash = $2`,
      [id, sailor.hash, action, note],
    );

    if (action === "replied") {
      const c = sailor.city;
      await db.query(
        `insert into replies (bottle_id, reader_hash, author_kind, city, country, body, arrives_at)
         values ($1, $2, 'human', $3, $4, $5, now() + make_interval(secs => $6))`,
        [id, sailor.hash, c.en, c.countryEn, body, waveSeconds()],
      );
    }

    const sunk = rows[0].hop_count >= RULES.maxReaders;
    await db.query(
      `update bottles
          set status = $2, retired_reason = $3, held_by = null, held_at = null,
              arrives_at = now() + make_interval(secs => $4)
        where id = $1`,
      [id, sunk ? "retired" : "drifting", sunk ? "sunk" : null, waveSeconds()],
    );
    return { sunk };
  });

  return Response.json({ ok: true, ...result });
});
