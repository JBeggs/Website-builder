/** GitHub / Vercel project name derived from company display name (shared client + server). */

const MAX_REPO_NAME_LEN = 90;

export function slugifyRepoName(input: string, maxLen = MAX_REPO_NAME_LEN): string {
  let s = input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-+/g, '-');
  if (s.length > maxLen) {
    s = s.slice(0, maxLen).replace(/-+$/, '');
  }
  return s;
}

export function baseRepoNameFromCompany(company: { name: string; slug: string }): string {
  const fromName = slugifyRepoName(company.name.trim());
  if (fromName) return fromName;
  const fromSlug = slugifyRepoName(company.slug.trim());
  return fromSlug || 'store';
}

export function legacySiteSlugRepoName(companySlug: string): string {
  return `site-${slugifyRepoName(companySlug)}`;
}

export function repoNameWithSuffix(base: string, suffixIndex: number): string {
  if (suffixIndex <= 1) return base;
  const suffix = `-${suffixIndex}`;
  const trimmed =
    base.length + suffix.length > MAX_REPO_NAME_LEN
      ? base.slice(0, MAX_REPO_NAME_LEN - suffix.length).replace(/-+$/, '')
      : base;
  return `${trimmed}${suffix}`;
}

/** Client-side preview (collision suffixes resolved only on server). */
export function previewRepoNameForCompany(company: { name: string; slug: string }): string {
  return baseRepoNameFromCompany(company);
}

export function parseRepoNameFromFullName(full?: string): string | null {
  if (!full) return null;
  const idx = full.lastIndexOf('/');
  return idx >= 0 ? full.slice(idx + 1) : full;
}