import pg from "pg";

const password = process.env.DB_PASSWORD;
const client = new pg.Client({
  host: "aws-0-ap-southeast-1.pooler.supabase.com",
  port: 5432,
  user: "postgres.bgppygtbbzmjbjhrepmd",
  password,
  database: "postgres",
  ssl: { rejectUnauthorized: false },
});

await client.connect();

const tables = await client.query(
  "select tablename, rowsecurity from pg_tables where schemaname='public' order by tablename",
);
console.log("Tabel + status RLS:");
for (const r of tables.rows) {
  console.log(`  ${r.tablename}: RLS=${r.rowsecurity}`);
}

const policies = await client.query(
  "select tablename, cmd, policyname, roles::text as roles from pg_policies where schemaname='public' order by tablename, policyname",
);
console.log("\nPolicies:");
for (const r of policies.rows) {
  console.log(`  ${r.tablename} | ${r.cmd} | roles=${r.roles} | ${r.policyname}`);
}

await client.end();
