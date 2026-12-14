export const dynamic = 'force-dynamic';

import { Metadata } from 'next';
import GenericSlugDispatcherClient from './generic-slug-dispatcher';
import { SEO_CONFIG } from '@/lib/seo/config';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  const displaySlug = slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return {
    title: displaySlug ? `${displaySlug} | ${SEO_CONFIG.brandName}` : SEO_CONFIG.brandName,
    description: `Access your portal for ${displaySlug}. Manage students, attendance, exams, and more on ${SEO_CONFIG.brandName}.`,
  };
}

export default function GenericSlugDispatcher() {
  return <GenericSlugDispatcherClient />;
}
