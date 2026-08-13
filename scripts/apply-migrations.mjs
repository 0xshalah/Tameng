import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";

const password = process.env.DB_PASSWORD;
if (!password) {
  console.error("Set DB_PASSWORD env var first.");
  process.exit(1);
}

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

let client = null;
for (const cfg of candidates) {
  const c = new pg.Client({
    ...cfg,
    password,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 15000,
  });
  try {
    await c.connect();
    console.log("Connected via:", cfg.host);
    client = c;
    break;
  } catch (err) {
    console.error("Failed with", cfg.host, "->", err.message);
  }
}

if (!client) {
  throw new Error("Tidak bisa terhubung ke database.");
}

await client.query(`
  create table if not exists public.schema_migrations (
    version text primary key,
    applied_at timestamptz not null default now()
  )
`);

const waitlistCheck = await client.query(
  `select to_regclass('public.waitlist') as r`,
);
const migrationsCheck = await client.query(
  `select 1 from public.schema_migrations where version = '0001'`,
);
if (waitlistCheck.rows[0].r && migrationsCheck.rows.length === 0) {
  await client.query(
    `insert into public.schema_migrations (version) values ('0001')`,
  );
  console.log("Seeded 0001 (sudah diterapkan sebelumnya).");
}

const dir = path.join(process.cwd(), "supabase", "migrations");
const files = readdirSync(dir)
  .filter((f) => f.endsWith(".sql"))
  .sort();

for (const file of files) {
  const version = file.split("_")[0];
  const done = await client.query(
    `select 1 from public.schema_migrations where version = $1`,
    [version],
  );
  if (done.rows.length > 0) {
    console.log("Skip (sudah diterapkan):", file);
    continue;
  }
  await client.query(readFileSync(path.join(dir, file), "utf8"));
  await client.query(
    `insert into public.schema_migrations (version) values ($1)`,
    [version],
  );
  console.log("Applied:", file);
}

await client.end();
