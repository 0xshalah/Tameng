# Tameng Security Baseline — {{project_name}}
# Standard: OWASP Top 10:2025. Project: {{core_feature}} (untuk {{target_user}})

You are building this application with security as a hard requirement, not
an afterthought. Every MUST rule below is non-negotiable.

{{security_blocks_cursor}}

## Before calling any feature done
- Verify the PRD.md acceptance criteria for the requirement you worked on — with real tests, not claims.
- Confirm no secret appears in the diff.
- Confirm every new table has RLS enabled with correct ownership policies.
- Run through the Security Pass checklist in tasks.md (mapped to OWASP Top 10:2025).
