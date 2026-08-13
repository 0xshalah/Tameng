import { readFileSync } from "node:fs";
import pg from "pg";

const password = process.env.DB_PASSWORD;
if (!password) {
  console.error("Set DB_PASSWORD env var first.");
  process.exit(1);
}

const sql = readFileSync(
  new URL("../supabase/migrations/0001_waitlist.sql", import.meta.url),
  "utf8",
);

const candidates = [
  {
    host: "aws-0-ap-southeast-1.pooler.supabase.com",
    port: 5432,
    user: "postgres.bgppygtbbzmjbjhrepmd",
    database: "postgres",
  },
  {
    host: "db.bgppygtbbzmjbjhrepmd.supabase.co",
    port: 5432,
    user: "postgres",
    database: "postgres",
  },
];

let lastError;
for (const cfg of candidates) {
  const client = new pg.Client({
    ...cfg,
    password,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 15000,
  });
  try {
    await client.connect();
    console.log("Connected via:", cfg.host);
    await client.query(sql);
    const check = await client.query(
      `select tablename, rowsecurity from pg_tables where tablename = 'waitlist'`,
    );
    console.log("Migration applied. RLS status:", check.rows);
    await client.end();
    process.exit(0);
  } catch (err) {
    lastError = err;
    console.error("Failed with", cfg.host, "->", err.message);
  }
}

throw lastError;
