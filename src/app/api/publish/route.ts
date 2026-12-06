import { NextResponse } from 'next/server';
import { assertCanPublish, PublishAuthError } from '@/lib/server/publish-auth';
import { runPublishPipeline } from '@/lib/server/publish-pipeline';
import { GithubTemplateNotConfiguredError } from '@/lib/server/github';
import { VercelPublishError } from '@/lib/server/vercel-errors';
import type { StoreLayoutId } from '@/lib/site-config';
export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const { accessToken, companyId, company } = await assertCanPublish(request);
    const body = (await request.json()) as {
      layout?: StoreLayoutId;
      existingPublish?: {
        githubRepo?: string;
        githubRepoName?: string;
        vercelProjectId?: string;
        liveUrl?: string;
      };
    };

    const layout = body.layout || 'modern';
    const job = await runPublishPipeline({
      company,
      layout,
      existingPublish: body.existingPublish,
      accessToken,
      companyId,
    });

    return NextResponse.json({ success: true, data: job });
  } catch (err) {
    if (err instanceof PublishAuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof GithubTemplateNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    if (err instanceof VercelPublishError) {
      return NextResponse.json({ error: err.userMessage }, { status: err.status });
    }
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Publish failed' },
      { status: 500 }
    );
  }
}