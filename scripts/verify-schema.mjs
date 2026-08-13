import { readFileSync } from "node:fs";
import pg from "pg";

const password = process.env.DB_PASSWORD;
if (!password) {
  console.error("Set DB_PASSWORD env var first.");
  process.exit(1);
}

const schemaSql = readFileSync(process.argv[2], "utf8");

const client = new pg.Client({
  host: "aws-0-ap-southeast-1.pooler.supabase.com",
  port: 5432,
  user: "postgres.bgppygtbbzmjbjhrepmd",
  password,
  database: "postgres",
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 15000,
});

await client.connect();
try {
  await client.query("begin");
  await client.query(schemaSql);

  const check = await client.query(`
    select tablename, rowsecurity from pg_tables
    where schemaname = 'public'
      and tablename in ('profiles', 'attachments', 'payments')
  `);
  console.log("Tabel hasil schema.sql (dalam transaksi):", check.rows);

  const policies = await client.query(
    "select count(*)::int as n from pg_policies where schemaname = 'public'",
  );
  console.log("Total policy RLS visible:", policies.rows[0].n);
} finally {
  await client.query("rollback");
  console.log("Rollback OK — tidak ada perubahan di database.");
  await client.end();
}
