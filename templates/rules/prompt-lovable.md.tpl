# Mega-Prompt untuk Lovable / Bolt — {{project_name}}

Tempel seluruh isi file ini sebagai prompt pertama kamu.

---

Build the following application. Treat every security constraint below as
non-negotiable requirements, not suggestions.

## Product

{{idea_summary}}

Core feature for the first version: {{core_feature}}.
Primary users: {{target_user}}.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase (database + auth + storage)
- Server-side validation for everything

## Security requirements (hard constraints)

{{security_blocks_lovable}}

## Database

A ready-to-run schema is provided in `schema.sql` of this Build Pack. Run it
in the Supabase SQL editor. Every table in it already has Row Level Security
enabled — do not remove or weaken any policy.

## Definition of done

1. Every feature from the PRD.md marked P1 works end to end.
2. Every table has RLS active with owner-scoped policies.
3. No secrets in the codebase.
4. The Security Pass checklist in tasks.md is fully checked.
