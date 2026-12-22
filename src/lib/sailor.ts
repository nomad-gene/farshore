import "server-only";
import { createHash } from "node:crypto";
import { resolveCity, type City } from "./cities";

// The browser keeps a random sailor id in localStorage and sends it as a header.
// The server only ever stores a salted hash of it.
const SALT = process.env.SAILOR_SALT ?? "farshore-dev-salt";
const ID_RE = /^[0-9a-f-]{32,40}$/i;

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message?: string,
  ) {
    super(message ?? code);
  }
}

export type Sailor = { hash: string; tz: string; city: City };

export function getSailor(req: Request): Sailor {
  const id = req.headers.get("x-sailor-id") ?? "";
  if (!ID_RE.test(id)) throw new HttpError(401, "no_sailor", "Missing sailor id.");
  const tz = req.headers.get("x-sailor-tz") ?? "";
  const city = resolveCity(tz);
  const hash = createHash("sha256").update(SALT + ":" + id).digest("hex");
  return { hash, tz: city.tz, city };
}

export function handle<C = unknown>(fn: (req: Request, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    try {
      return await fn(req, ctx);
    } catch (err) {
      if (err instanceof HttpError) {
        return Response.json({ error: err.code, message: err.message }, { status: err.status });
      }
      console.error(err);
      return Response.json({ error: "server_error", message: "Something went wrong. Please try again in a moment." }, { status: 500 });
    }
  };
}
