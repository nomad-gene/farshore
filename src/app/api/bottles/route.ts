import { query } from "@/lib/db";
import { getSailor, handle, HttpError } from "@/lib/sailor";
import { RULES, waveSeconds, detectLang } from "@/lib/rules";
import { reviewLetter } from "@/lib/ai";

// Float a new bottle.
export const POST = handle(async (req) => {
  const sailor = getSailor(req);
  const { body, careAcknowledged } = (await req.json().catch(() => ({}))) as {
    body?: string;
    careAcknowledged?: boolean;
  };
  const text = (body ?? "").trim();
  if (!text) throw new HttpError(400, "empty", "Write something first.");
  if (text.length > RULES.maxBody) throw new HttpError(400, "too_long", `Letters can be up to ${RULES.maxBody} characters.`);

  const { rows: countRows } = await query<{ n: number }>(
    `select count(*)::int as n from bottles
      where sender_hash = $1 and created_at > now() - interval '1 day'`,
    [sailor.hash],
  );
  if (countRows[0].n >= RULES.floatsPerDay) {
    throw new HttpError(429, "float_limit", `You can send ${RULES.floatsPerDay} bottles a day. Come back tomorrow.`);
  }

  const review = await reviewLetter(text);
  if (review.verdict === "block") {
    const msg =
      review.reason === "personal_info"
        ? "Bottles can't carry personal details like phone numbers, emails or social handles."
        : review.reason === "spam"
          ? "Ads and links can't go out to sea."
          : "Some words here could hurt a stranger. Please soften them and try again.";
    throw new HttpError(422, `blocked_${review.reason ?? "abuse"}`, msg);
  }
  if (review.crisis && !careAcknowledged) {
    // Ask first: show where to get help, then let the writer decide.
    return Response.json({ needsCare: true });
  }

  const c = sailor.city;
  const { rows } = await query<{ id: string; arrives_at: string }>(
    `insert into bottles (sender_hash, body, lang, origin_tz, origin_city, origin_country,
                          origin_lat, origin_lng, arrives_at)
     values ($1, $2, $3, $4, $5, $6, $7, $8, now() + make_interval(secs => $9))
     returning id, arrives_at`,
    [sailor.hash, text, detectLang(text), c.tz, c.en, c.countryEn, c.lat, c.lng, waveSeconds()],
  );
  return Response.json({ bottle: rows[0] }, { status: 201 });
});
