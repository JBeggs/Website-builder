'use client';

import { StorefrontShell } from '@/components/storefront/storefront-shell';

/** Static demo of the published storefront UI (builder deployment only). */
export default function DemoStorePage() {
  return <StorefrontShell view="home" demoSlug="everloom" />;
}