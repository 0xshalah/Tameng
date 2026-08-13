import pg from "pg";

export async function withDb<T>(
  fn: (client: pg.Client) => Promise<T>,
): Promise<T | null> {
  const url = process.env.DATABASE_URL;
  if (!url) return null;

  const parsed = new URL(url);
  const client = new pg.Client({
    host: parsed.hostname,
    port: Number(parsed.port || 5432),
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: parsed.pathname.slice(1) || "postgres",
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 15000,
  });

  try {
    await client.connect();
    return await fn(client);
  } finally {
    await client.end();
  }
}
