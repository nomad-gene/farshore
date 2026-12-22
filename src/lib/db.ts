import "server-only";
import pg from "pg";
import { createDatabaseConnector } from "@aws-amplifygen3/db-js";

// One pool per server process. db-js logs in as amplify_admin (RLS does not filter it),
// so every route must check itself which rows the caller may see.
const globalForPool = globalThis as unknown as { __farshorePool?: Promise<pg.Pool> };

async function createPool() {
  const db = createDatabaseConnector();
  const pool = new pg.Pool({ ...(await db.pgConfig()), max: 5 });
  pool.on("error", (err) => console.error("pg pool error", err));
  return pool;
}

export function getPool(): Promise<pg.Pool> {
  if (!globalForPool.__farshorePool) {
    globalForPool.__farshorePool = createPool().catch((err) => {
      globalForPool.__farshorePool = undefined;
      throw err;
    });
  }
  return globalForPool.__farshorePool;
}

export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params: unknown[] = [],
) {
  const pool = await getPool();
  return pool.query<T>(text, params);
}

export async function tx<T>(fn: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const pool = await getPool();
  const client = await pool.connect();
  try {
    await client.query("begin");
    const result = await fn(client);
    await client.query("commit");
    return result;
  } catch (err) {
    await client.query("rollback").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
