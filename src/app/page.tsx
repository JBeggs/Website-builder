'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { StorefrontShell } from '@/components/storefront/storefront-shell';
import Link from 'next/link';
import { Wand2, Share2, Store, Calendar, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';

const features = [
  {
    icon: Wand2,
    title: 'Website Builder Wizard',
    description: 'Set up your online store in minutes with our step-by-step wizard. Add branding, products, and configure shipping.',
  },
  {
    icon: Share2,
    title: 'Multi-Platform Posting',
    description: 'Compose once, share everywhere. Post to WhatsApp, Facebook, Twitter, LinkedIn, Instagram, and YouTube.',
  },
  {
    icon: Calendar,
    title: 'Content Calendar',
    description: 'Plan and schedule your posts ahead of time. Never miss an important date or promotion.',
  },
  {
    icon: Store,
    title: 'Live Store Preview',
    description: 'See your storefront come to life as you build. Real-time preview with your branding and products.',
  },
];

const benefits = [
  'Free to get started',
  'No coding required',
  'Mobile-friendly stores',
  'Integrated payments via Yoco',
  'Shipping with Courier Guy',
  'CRM and invoicing included',
];

const isStorefront = process.env.NEXT_PUBLIC_APP_MODE === 'storefront';

export default function LandingPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isStorefront) return;
    if (!isLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isStorefront) {
    return <StorefrontShell view="home" />;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
              <Wand2 className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">SiteBuilder</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              Sign in
            </Link>
            <Link href="/signup">
              <Button>Get Started Free</Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden py-20 sm:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
                Build your online presence{' '}
                <span className="text-blue-600">in minutes</span>
              </h1>
              <p className="mt-6 text-lg leading-8 text-gray-600">
                Create a professional online store and reach your customers across all social platforms.
                No coding required. Free to start.
              </p>
              <div className="mt-10 flex items-center justify-center gap-4">
                <Link href="/signup">
                  <Button size="lg" className="gap-2">
                    Start Building <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button variant="outline" size="lg">
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          <div className="absolute -top-40 right-0 -z-10 h-[500px] w-[500px] rounded-full bg-blue-50 blur-3xl" />
          <div className="absolute -bottom-40 left-0 -z-10 h-[500px] w-[500px] rounded-full bg-purple-50 blur-3xl" />
        </section>

        <section className="border-y border-gray-100 bg-gray-50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">
                Everything you need to succeed online
              </h2>
              <p className="mt-4 text-lg text-gray-600">
                From store setup to social posting, we&apos;ve got you covered.
              </p>
            </div>

            <div className="mx-auto mt-16 grid max-w-5xl gap-8 sm:grid-cols-2">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
                      <Icon className="h-6 w-6 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">{feature.title}</h3>
                    <p className="mt-2 text-gray-600">{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">
                Why choose SiteBuilder?
              </h2>
              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {benefits.map((benefit) => (
                  <div
                    key={benefit}
                    className="flex items-center gap-3 rounded-lg bg-gray-50 px-4 py-3"
                  >
                    <CheckCircle className="h-5 w-5 flex-shrink-0 text-green-500" />
                    <span className="text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-blue-600 py-20">
          <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Ready to get started?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-blue-100">
              Join thousands of businesses already using SiteBuilder to grow their online presence.
            </p>
            <div className="mt-8">
              <Link href="/signup">
                <Button
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-blue-50"
                >
                  Create Your Store Now
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-100 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
              <Wand2 className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-semibold text-gray-900">SiteBuilder</span>
          </div>
          <p className="mt-4 text-sm text-gray-500">
            &copy; {new Date().getFullYear()} SiteBuilder. Powered by 3Pillars.
          </p>
        </div>
      </footer>
    </div>
  );
}
