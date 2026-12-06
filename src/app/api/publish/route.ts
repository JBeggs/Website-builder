import { NextResponse } from 'next/server';
import { assertCanPublish, PublishAuthError } from '@/lib/server/publish-auth';
import { runPublishPipeline } from '@/lib/server/publish-pipeline';
import type { StoreLayoutId } from '@/lib/site-config';
export const maxDuration = 120;

export async function POST(request: Request) {
  try {
    const { accessToken, companyId } = await assertCanPublish(request);
    const body = (await request.json()) as {
      layout?: StoreLayoutId;
      existingPublish?: {
        githubRepo?: string;
        vercelProjectId?: string;
        liveUrl?: string;
      };
    };

    const headers = {
      Authorization: `Bearer ${accessToken}`,
      'X-Company-Id': companyId,
    };
    const companyRes = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || 'https://3pillars.pythonanywhere.com/api'}/v1/companies/me/`,
      { headers }
    );
    if (!companyRes.ok) {
      return NextResponse.json({ error: 'Failed to load company' }, { status: 502 });
    }
    const company = (await companyRes.json()) as Parameters<
      typeof runPublishPipeline
    >[0]['company'];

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
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Publish failed' },
      { status: 500 }
    );
  }
}