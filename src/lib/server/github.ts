const GITHUB_API = 'https://api.github.com';

function githubHeaders(): Record<string, string> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error('GITHUB_TOKEN is not configured');
  }
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
  };
}

export function isGithubConfigured(): boolean {
  return Boolean(process.env.GITHUB_TOKEN && process.env.GITHUB_OWNER);
}

export function companyRepoName(slug: string): string {
  const safe = slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-');
  return `site-${safe}`;
}

export function fullRepoSlug(owner: string, repoName: string): string {
  return `${owner}/${repoName}`;
}

async function githubJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${GITHUB_API}${path}`, {
    ...init,
    headers: { ...githubHeaders(), ...(init?.headers as Record<string, string>) },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GitHub API ${path}: ${res.status} ${text}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export async function repoExists(owner: string, repoName: string): Promise<boolean> {
  const res = await fetch(`${GITHUB_API}/repos/${owner}/${repoName}`, {
    headers: githubHeaders(),
  });
  return res.ok;
}

export async function createRepoFromTemplate(owner: string, repoName: string): Promise<string> {
  const template = process.env.GITHUB_TEMPLATE_REPO || 'JBeggs/Website-builder';
  const [templateOwner, templateRepo] = template.split('/');
  await githubJson(`/repos/${templateOwner}/${templateRepo}/generate`, {
    method: 'POST',
    body: JSON.stringify({
      owner,
      name: repoName,
      private: true,
      description: `Published storefront for ${repoName}`,
    }),
  });
  return fullRepoSlug(owner, repoName);
}

export async function getDefaultBranchSha(owner: string, repoName: string): Promise<string> {
  const repo = await githubJson<{ default_branch: string }>(`/repos/${owner}/${repoName}`);
  const ref = await githubJson<{ object: { sha: string } }>(
    `/repos/${owner}/${repoName}/git/ref/heads/${repo.default_branch}`
  );
  return ref.object.sha;
}

export async function createBranch(
  owner: string,
  repoName: string,
  branchName: string,
  fromSha: string
): Promise<void> {
  await githubJson(`/repos/${owner}/${repoName}/git/refs`, {
    method: 'POST',
    body: JSON.stringify({ ref: `refs/heads/${branchName}`, sha: fromSha }),
  });
}

type ContentFile = { sha?: string; content?: string };

export async function getFile(
  owner: string,
  repoName: string,
  path: string,
  ref?: string
): Promise<ContentFile | null> {
  const query = ref ? `?ref=${encodeURIComponent(ref)}` : '';
  const res = await fetch(`${GITHUB_API}/repos/${owner}/${repoName}/contents/${path}${query}`, {
    headers: githubHeaders(),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<ContentFile>;
}

export async function upsertFile(
  owner: string,
  repoName: string,
  path: string,
  contentUtf8: string,
  message: string,
  branch: string
): Promise<string> {
  const existing = await getFile(owner, repoName, path, branch);
  const content = Buffer.from(contentUtf8, 'utf8').toString('base64');
  const body: Record<string, string> = { message, content, branch };
  if (existing?.sha) body.sha = existing.sha;

  const result = await githubJson<{ commit: { sha: string } }>(
    `/repos/${owner}/${repoName}/contents/${path}`,
    { method: 'PUT', body: JSON.stringify(body) }
  );
  return result.commit.sha;
}

export async function mergeBranch(
  owner: string,
  repoName: string,
  head: string,
  base: string
): Promise<void> {
  await githubJson(`/repos/${owner}/${repoName}/merges`, {
    method: 'POST',
    body: JSON.stringify({ base, head, commit_message: `Merge ${head} into ${base}` }),
  });
}

export async function publishConfigToRepo(params: {
  owner: string;
  repoName: string;
  configJson: string;
}): Promise<{ branch: string; commitSha: string; repoFullName: string }> {
  const { owner, repoName, configJson } = params;
  const exists = await repoExists(owner, repoName);
  let repoFullName = fullRepoSlug(owner, repoName);
  if (!exists) {
    repoFullName = await createRepoFromTemplate(owner, repoName);
  }

  const defaultSha = await getDefaultBranchSha(owner, repoName);
  const branch = `publish-${Date.now()}`;
  await createBranch(owner, repoName, branch, defaultSha);
  const commitSha = await upsertFile(
    owner,
    repoName,
    'site-config.json',
    configJson,
    `chore: publish storefront config`,
    branch
  );
  await mergeBranch(owner, repoName, branch, 'main').catch(async () => {
    // Repo may use master as default
    await mergeBranch(owner, repoName, branch, 'master');
  });

  return { branch, commitSha, repoFullName };
}

/** Simulated pipeline when tokens are absent (local screenshots / CI). */
export async function mockPublishConfig(): Promise<{
  branch: string;
  commitSha: string;
  repoFullName: string;
}> {
  await new Promise((r) => setTimeout(r, 400));
  return {
    branch: 'publish-mock',
    commitSha: 'mock-commit-sha',
    repoFullName: 'JBeggs/site-demo-mock',
  };
}