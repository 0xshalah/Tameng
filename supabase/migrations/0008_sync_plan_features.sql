update public.plans
set features = '["Security Pack baseline (CLAUDE.md + .cursorrules)", "Workspace chat + generator PRD demo", "3 Build Pack per 24 jam"]'::jsonb
where id = 'free';

update public.plans
set features = '["Build Pack penuh 7 file — PRD spec-driven", "Aturan keamanan level MUST (OWASP Top 10:2025)", "schema.sql + RLS policies otomatis", "Checklist UU PDP per aplikasimu"]'::jsonb
where id = 'single';

update public.plans
set features = '["Build Pack tanpa batas", "Semua fitur Satu Paket", "Prioritas akses fitur baru", "Support prioritas"]'::jsonb
where id = 'monthly';
