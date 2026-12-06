import { userCanManageCompany } from '../company-permissions';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://3pillars.pythonanywhere.com/api';

export class PublishAuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type CompanyMe = {
  id: string;
  slug: string;
  is_owner?: boolean;
};

export async function assertCanPublish(request: Request): Promise<{
  companyId: string;
  accessToken: string;
  company: CompanyMe;
}> {
  const authorization = request.headers.get('authorization');
  const companyId = request.headers.get('x-company-id');
  if (!authorization?.startsWith('Bearer ') || !companyId) {
    throw new PublishAuthError('Authentication required', 401);
  }
  const accessToken = authorization.slice('Bearer '.length);

  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
    'X-Company-Id': companyId,
    'Content-Type': 'application/json',
  };

  const companyRes = await fetch(`${API_BASE_URL}/v1/companies/me/`, { headers });
  if (!companyRes.ok) {
    throw new PublishAuthError('Could not verify company access', 403);
  }
  const company = (await companyRes.json()) as CompanyMe;
  if (company.id !== companyId) {
    throw new PublishAuthError('Company mismatch', 403);
  }

  const roleHeader = request.headers.get('x-profile-role');
  const profileRole: string | null = roleHeader;

  const isOwner = Boolean(company.is_owner);
  if (!userCanManageCompany(isOwner, profileRole)) {
    throw new PublishAuthError('Only business owners and admins can publish', 403);
  }

  return { companyId, accessToken, company };
}

export async function patchCompanyWebsite(
  accessToken: string,
  companyId: string,
  website: string
): Promise<void> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
    'X-Company-Id': companyId,
    'Content-Type': 'application/json',
  };
  const res = await fetch(`${API_BASE_URL}/v1/companies/${companyId}/`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ website }),
  });
  if (!res.ok) {
    console.warn('Failed to PATCH company.website', await res.text());
  }
}