# Publish pipeline

Each company gets `site-{slug}` on GitHub and a matching Vercel project. The builder calls `/api/publish` (managers only).

## Stored metadata

- **`company.website`** — live deployment URL (PATCH after publish).
- **`site-config.json`** in the company repo — layout, branding, `publish.githubRepo`, `publish.vercelProjectId`.

### Suggested backend fields (not implemented yet)

`github_repo`, `vercel_project_id`, `published_at` on `EcommerceCompany` for multi-device builder state and auditing.

## Template repo

Mark **`JBeggs/Website-builder`** as a GitHub template repository so `generate` works.

## Auth

Publish routes verify the caller with `GET /v1/companies/me/` (company id must match `X-Company-Id`) and a `PATCH /v1/companies/{id}/` probe — same rules as `user_may_manage_company` on the backend. Expired tokens return 401.