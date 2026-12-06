import { getStoredTokens, getStoredCompanyId } from './publish-client-storage';
import { getStoredPublishRepoName } from './publish-repo-storage';
import { parseRepoNameFromFullName } from './repo-name';
import type { PublishJobResult } from './publish-types';
import type { StoreLayoutId } from './site-config';
export type PublishStatusResponse = {
  deploymentId: string;
  readyState: string;
  liveUrl: string;
  building: boolean;
  ready: boolean;
};

function publishHeaders(): Record<string, string> {
  const tokens = getStoredTokens();
  const companyId = getStoredCompanyId();
  if (!tokens?.access || !companyId) {
    throw new Error('Sign in and select a company to publish');
  }
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${tokens.access}`,
    'X-Company-Id': companyId,
  };
}

export async function startPublish(params: {
  layout: StoreLayoutId;
  existingPublish?: {
    githubRepo?: string;
    githubRepoName?: string;
    vercelProjectId?: string;
    liveUrl?: string;
  };
}): Promise<PublishJobResult> {
  const companyId = getStoredCompanyId();
  const storedRepoName = companyId ? getStoredPublishRepoName(companyId) : null;
  const mergedPublish = {
    ...params.existingPublish,
    githubRepoName:
      params.existingPublish?.githubRepoName ||
      storedRepoName ||
      parseRepoNameFromFullName(params.existingPublish?.githubRepo) ||
      undefined,
  };

  const res = await fetch('/api/publish', {
    method: 'POST',
    headers: publishHeaders(),
    body: JSON.stringify({
      layout: params.layout,
      existingPublish: mergedPublish,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Publish failed');
  }
  return data.data as PublishJobResult;
}

export async function pollPublishStatus(params: {
  deploymentId: string;
  projectName: string;
  mock: boolean;
}): Promise<PublishStatusResponse> {
  const query = new URLSearchParams({
    deploymentId: params.deploymentId,
    projectName: params.projectName,
    mock: params.mock ? 'true' : 'false',
  });
  const res = await fetch(`/api/publish/status?${query}`, {
    headers: publishHeaders(),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Status check failed');
  }
  return data.data as PublishStatusResponse;
}