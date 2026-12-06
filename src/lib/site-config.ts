import rawDefault from '../../site-config.json';
export type StoreLayoutId = 'modern' | 'classic' | 'minimal' | 'bold';

export interface SiteConfigContact {
  email?: string;
  phone?: string;
  addressLine?: string;
}

export interface SiteConfigPublishMeta {
  githubRepo?: string;
  githubRepoName?: string;
  vercelProjectId?: string;
  vercelProjectName?: string;
  liveUrl?: string;
}

export interface SiteConfig {
  version: number;
  companyId: string;
  companySlug: string;
  layout: StoreLayoutId;
  brandColor: string;
  logoUrl: string;
  name: string;
  description: string;
  contact: SiteConfigContact;
  publish?: SiteConfigPublishMeta;
}

export const defaultSiteConfig = rawDefault as SiteConfig;

export type SiteConfigCompanySource = {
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

export function buildSiteConfig(
  company: SiteConfigCompanySource,
  layout: StoreLayoutId,
  publishMeta?: SiteConfigPublishMeta
): SiteConfig {
  const addressParts = [
    company.address_street,
    company.address_city,
    company.address_country,
  ].filter(Boolean);

  return {
    version: 1,
    companyId: company.id,
    companySlug: company.slug,
    layout,
    brandColor: company.brand_color || '#3B82F6',
    logoUrl: company.logo_url || '',
    name: company.name,
    description: company.description || company.name,
    contact: {
      email: company.email,
      phone: company.phone,
      addressLine: addressParts.join(', '),
    },
    publish: publishMeta,
  };
}

export function readSiteConfig(): SiteConfig {
  if (process.env.NEXT_PUBLIC_APP_MODE === 'storefront') {
    return {
      ...defaultSiteConfig,
      companyId: process.env.NEXT_PUBLIC_COMPANY_ID || defaultSiteConfig.companyId,
      companySlug: process.env.NEXT_PUBLIC_COMPANY_SLUG || defaultSiteConfig.companySlug,
      layout: (process.env.NEXT_PUBLIC_STORE_LAYOUT as StoreLayoutId) || defaultSiteConfig.layout,
    };
  }
  return defaultSiteConfig;
}

export function layoutStorageKey(companyId: string): string {
  return `sitebuilder_layout_${companyId}`;
}