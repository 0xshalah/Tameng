import { isAdminAuthed } from "@/lib/admin-auth";
import { withDb } from "@/lib/db";

export const dynamic = "force-dynamic";

interface Row {
  email: string;
  source: string;
  created_at: Date;
}

function escapeCsv(value: string): string {
  return `"${String(value).replaceAll('"', '""')}"`;
}

export async function GET() {
  if (!(await isAdminAuthed())) {
    return new Response("Unauthorized", { status: 401 });
  }

  const rows = await withDb<Row[]>(
    async (client) =>
      (
        await client.query(
          "select email, source, created_at from waitlist order by created_at asc",
        )
      ).rows,
  );

  if (!rows) {
    return new Response("DATABASE_URL belum diset", { status: 500 });
  }

  const lines = [
    "email,source,created_at",
    ...rows.map((r) =>
      [
        escapeCsv(r.email),
        escapeCsv(r.source),
        escapeCsv(r.created_at.toISOString()),
      ].join(","),
    ),
  ];

  const date = new Date().toISOString().slice(0, 10);

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tameng-waitlist-${date}.csv"`,
    },
  });
}
