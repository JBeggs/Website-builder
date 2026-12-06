import { getStoredTokens, getStoredCompanyId } from './publish-client-storage';
import type { PublishJobResult } from './publish-types';
import type { StoreLayoutId } from './site-config';
import { getAuthSessionMeta } from './auth-session';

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
  const meta = getAuthSessionMeta();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${tokens.access}`,
    'X-Company-Id': companyId,
  };
  if (meta?.profileRole) {
    headers['X-Profile-Role'] = meta.profileRole;
  }
  return headers;
}

export async function startPublish(params: {
  layout: StoreLayoutId;
  existingPublish?: {
    githubRepo?: string;
    vercelProjectId?: string;
    liveUrl?: string;
  };
}): Promise<PublishJobResult> {
  const res = await fetch('/api/publish', {
    method: 'POST',
    headers: publishHeaders(),
    body: JSON.stringify({
      layout: params.layout,
      existingPublish: params.existingPublish,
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