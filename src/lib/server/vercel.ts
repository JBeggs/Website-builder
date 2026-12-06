const VERCEL_API = 'https://api.vercel.com';

function vercelQuery(): string {
  const teamId = process.env.VERCEL_TEAM_ID;
  return teamId ? `?teamId=${encodeURIComponent(teamId)}` : '';
}

function vercelHeaders(): Record<string, string> {
  const token = process.env.VERCEL_TOKEN;
  if (!token) throw new Error('VERCEL_TOKEN is not configured');
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export function isVercelConfigured(): boolean {
  return Boolean(process.env.VERCEL_TOKEN);
}

type VercelProject = { id: string; name: string };

export async function findProjectByName(name: string): Promise<VercelProject | null> {
  const res = await fetch(`${VERCEL_API}/v9/projects${vercelQuery()}`, {
    headers: vercelHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  const data = (await res.json()) as { projects: VercelProject[] };
  return data.projects.find((p) => p.name === name) ?? null;
}

export async function createProjectForRepo(
  projectName: string,
  githubRepoFullName: string
): Promise<VercelProject> {
  const existing = await findProjectByName(projectName);
  if (existing) return existing;

  const res = await fetch(`${VERCEL_API}/v11/projects${vercelQuery()}`, {
    method: 'POST',
    headers: vercelHeaders(),
    body: JSON.stringify({
      name: projectName,
      framework: 'nextjs',
      gitRepository: {
        type: 'github',
        repo: githubRepoFullName,
      },
    }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<VercelProject>;
}

export async function upsertProjectEnv(
  projectId: string,
  env: Record<string, string>
): Promise<void> {
  for (const [key, value] of Object.entries(env)) {
    const res = await fetch(
      `${VERCEL_API}/v10/projects/${projectId}/env${vercelQuery()}`,
      {
        method: 'POST',
        headers: vercelHeaders(),
        body: JSON.stringify({
          key,
          value,
          type: 'plain',
          target: ['production', 'preview', 'development'],
        }),
      }
    );
    if (!res.ok && res.status !== 409) {
      console.warn(`Env ${key}:`, await res.text());
    }
  }
}

type Deployment = {
  id: string;
  url: string;
  readyState: string;
  alias?: string[];
};

export async function createProductionDeployment(
  projectName: string,
  gitRepo: string,
  ref: string
): Promise<Deployment> {
  const res = await fetch(`${VERCEL_API}/v13/deployments${vercelQuery()}`, {
    method: 'POST',
    headers: vercelHeaders(),
    body: JSON.stringify({
      name: projectName,
      gitSource: {
        type: 'github',
        repo: gitRepo,
        ref,
      },
      target: 'production',
    }),
  });
  if (!res.ok) throw new Error(await res.text());
  const deployment = (await res.json()) as Deployment;
  return deployment;
}

export async function getDeployment(deploymentId: string): Promise<Deployment> {
  const res = await fetch(`${VERCEL_API}/v13/deployments/${deploymentId}${vercelQuery()}`, {
    headers: vercelHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<Deployment>;
}

export function deploymentLiveUrl(deployment: Deployment, projectName: string): string {
  const host = deployment.alias?.[0] || deployment.url;
  if (host.startsWith('http')) return host;
  return `https://${host || `${projectName}.vercel.app`}`;
}

const mockJobs = new Map<string, { startedAt: number }>();

export function mockStartDeployment(): { deploymentId: string; url: string } {
  const deploymentId = `dpl_mock_${Date.now()}`;
  mockJobs.set(deploymentId, { startedAt: Date.now() });
  return { deploymentId, url: 'https://site-demo-mock.vercel.app' };
}

export function mockDeploymentStatus(deploymentId: string): {
  readyState: string;
  url: string;
} {
  const job = mockJobs.get(deploymentId);
  const elapsed = job ? Date.now() - job.startedAt : 5000;
  if (elapsed < 2000) return { readyState: 'BUILDING', url: 'https://site-demo-mock.vercel.app' };
  if (elapsed < 4000) return { readyState: 'READY', url: 'https://site-demo-mock.vercel.app' };
  return { readyState: 'READY', url: 'https://site-demo-mock.vercel.app' };
}