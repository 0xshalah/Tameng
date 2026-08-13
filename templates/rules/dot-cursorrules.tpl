# Tameng Security Baseline — {{project_name}}
# Project: {{core_feature}} (untuk {{target_user}})

You are building this application with security as a hard requirement, not
an afterthought. Apply every rule below without exception.

{{security_blocks_cursor}}

## Before calling any feature done
- Confirm no secret appears in the diff.
- Confirm every new table has RLS enabled with correct policies.
- Run through the Security Pass checklist in tasks.md.
