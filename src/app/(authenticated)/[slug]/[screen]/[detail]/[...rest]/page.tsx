export const dynamic = 'force-dynamic';

import { Metadata } from 'next';
import TenantScreenDispatcherClient from '../../tenant-screen-dispatcher';
import { SEO_CONFIG } from '@/lib/seo/config';

type Props = {
  params: Promise<{ slug: string; screen: string; detail: string; rest: string[] }>;
};

const titleCase = (value: string) =>
  value
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const displaySlug = titleCase(slug);

  return {
    title: displaySlug ? `${displaySlug} | ${SEO_CONFIG.brandName}` : SEO_CONFIG.brandName,
    description: `Access your portal for ${displaySlug}. Manage students, attendance, exams, and more on ${SEO_CONFIG.brandName}.`,
  };
}

export default function TenantScreenRestDispatcher() {
  return <TenantScreenDispatcherClient />;
}
