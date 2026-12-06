import type { SiteConfig, StoreLayoutId } from '../site-config';
import { buildSiteConfig } from '../site-config';
import {
  companyRepoName,
  isGithubConfigured,
  mockPublishConfig,
  publishConfigToRepo,
} from './github';
import {
  createProductionDeployment,
  createProjectForRepo,
  deploymentLiveUrl,
  isVercelConfigured,
  mockStartDeployment,
  upsertProjectEnv,
} from './vercel';
import { patchCompanyWebsite } from './publish-auth';

import type { PublishJobResult, PublishStep, PublishStepId, PublishStepState } from '../publish-types';

export type { PublishJobResult, PublishStep };

const GITHUB_OWNER = () => process.env.GITHUB_OWNER || 'JBeggs';

export async function runPublishPipeline(params: {
  company: {
    id: string;
    slug: string;
    name: string;
    email: string;
    phone?: string;
    description?: string;
    brand_color?: string;
    logo_url?: string;
    address_street?: string;
    address_city?: string;
    address_country?: string;
  };
  layout: StoreLayoutId;
  existingPublish?: {
    githubRepo?: string;
    vercelProjectId?: string;
    liveUrl?: string;
  };
  accessToken: string;
  companyId: string;
}): Promise<PublishJobResult> {
  const steps: PublishStep[] = [
    { id: 'repo', label: 'GitHub repository', state: 'pending' },
    { id: 'template_copy', label: 'Copying template', state: 'pending' },
    { id: 'branch', label: 'Default branch ready', state: 'pending' },
    { id: 'commit', label: 'Site config commit', state: 'pending' },
    { id: 'merge', label: 'Publish to default branch', state: 'pending' },
    { id: 'vercel_project', label: 'Vercel project', state: 'pending' },
    { id: 'vercel_env', label: 'Environment variables', state: 'pending' },
    { id: 'deploy', label: 'Deployment', state: 'pending' },
    { id: 'live', label: 'Live site', state: 'pending' },
  ];

  const setStep = (id: PublishStepId, state: PublishStepState, detail?: string) => {
    const step = steps.find((s) => s.id === id);
    if (step) {
      step.state = state;
      step.detail = detail;
    }
  };

  const mock = !isGithubConfigured() || !isVercelConfigured();
  const repoName = companyRepoName(params.company.slug);
  const projectName = repoName;
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || 'https://3pillars.pythonanywhere.com/api';

  let repoFullName = params.existingPublish?.githubRepo || `${GITHUB_OWNER()}/${repoName}`;
  let branch = 'main';
  let defaultBranch = 'main';
  let commitSha = '';
  let vercelProjectId = params.existingPublish?.vercelProjectId || '';
  let deploymentId = '';
  let liveUrl = params.existingPublish?.liveUrl || '';

  const companyRecord = params.company;

  if (mock) {
    setStep('repo', 'running');
    const gh = await mockPublishConfig();
    repoFullName = gh.repoFullName;
    branch = gh.branch;
    defaultBranch = gh.defaultBranch;
    commitSha = gh.commitSha;
    setStep('repo', 'done', repoFullName);
    setStep('template_copy', 'done', 'Template ready');
    setStep('branch', 'done', branch);
    setStep('commit', 'done', commitSha.slice(0, 7));
    setStep('merge', 'done', branch);

    setStep('vercel_project', 'running');
    vercelProjectId = 'prj_mock';
    setStep('vercel_project', 'done', projectName);
    setStep('vercel_env', 'done', 'NEXT_PUBLIC_* (mock)');
    setStep('deploy', 'running');
    const mockDep = mockStartDeployment();
    deploymentId = mockDep.deploymentId;
    liveUrl = mockDep.url;
    setStep('deploy', 'done', deploymentId);
    setStep('live', 'done', liveUrl);

    return {
      mock: true,
      repoFullName,
      branch,
      commitSha,
      vercelProjectId,
      vercelProjectName: projectName,
      deploymentId,
      liveUrl,
      steps,
    };
  }

  setStep('repo', 'running');
  const publishMeta = {
    githubRepo: repoFullName,
    vercelProjectId: vercelProjectId || undefined,
    liveUrl: liveUrl || undefined,
  };
  const config: SiteConfig = buildSiteConfig(companyRecord, params.layout, publishMeta);

  setStep('template_copy', 'running');
  try {
    const gh = await publishConfigToRepo({
      owner: GITHUB_OWNER(),
      repoName,
      configJson: JSON.stringify(config, null, 2) + '\n',
      onProgress: (detail) => {
        if (detail.toLowerCase().includes('copy') || detail.toLowerCase().includes('waiting')) {
          setStep('template_copy', 'running', detail);
        }
        if (detail.toLowerCase().includes('already exists')) {
          setStep('repo', 'running', detail);
        }
      },
    });
    repoFullName = gh.repoFullName;
    branch = gh.branch;
    defaultBranch = gh.defaultBranch;
    commitSha = gh.commitSha;
    setStep('repo', 'done', repoFullName);
    setStep(
      'template_copy',
      'done',
      gh.seeded ? 'Seeded empty repo from template' : 'Template copy complete'
    );
    setStep('branch', 'done', defaultBranch);
    setStep('commit', 'done', commitSha.slice(0, 7));
    setStep('merge', 'done', `Committed to ${defaultBranch}`);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'GitHub failed';
    if (message.includes('template')) {
      setStep('repo', 'error', message);
    } else {
      setStep('template_copy', 'error', message);
    }
    throw err;
  }

  setStep('vercel_project', 'running');
  const project = await createProjectForRepo(projectName, repoFullName);
  vercelProjectId = project.id;
  setStep('vercel_project', 'done', project.name);

  setStep('vercel_env', 'running');
  await upsertProjectEnv(project.id, {
    NEXT_PUBLIC_API_URL: apiUrl,
    NEXT_PUBLIC_COMPANY_ID: params.company.id,
    NEXT_PUBLIC_COMPANY_SLUG: params.company.slug,
    NEXT_PUBLIC_APP_MODE: 'storefront',
    NEXT_PUBLIC_STORE_LAYOUT: params.layout,
  });
  setStep('vercel_env', 'done');

  setStep('deploy', 'running');
  const deployment = await createProductionDeployment(
    projectName,
    repoFullName,
    defaultBranch
  );
  deploymentId = deployment.id;
  liveUrl = deploymentLiveUrl(deployment, projectName);
  setStep('deploy', 'done', deploymentId);

  setStep('live', 'running');
  await patchCompanyWebsite(params.accessToken, params.companyId, liveUrl);
  setStep('live', 'done', liveUrl);

  return {
    mock: false,
    repoFullName,
    branch,
    commitSha,
    vercelProjectId,
    vercelProjectName: projectName,
    deploymentId,
    liveUrl,
    steps,
  };
}