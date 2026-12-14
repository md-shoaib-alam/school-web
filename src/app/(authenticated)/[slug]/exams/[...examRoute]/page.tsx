export const dynamic = 'force-dynamic';

import { Metadata } from 'next';
import { SEO_CONFIG } from '@/lib/seo/config';
import { ExamRouteClient } from './exam-route-client';

type Props = {
  params: Promise<{ slug: string; examRoute: string[] }>;
  searchParams: Promise<{ tab?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, examRoute } = await params;
  const displaySlug = slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  const examName = examRoute?.[0] ? decodeURIComponent(examRoute[0]) : 'Exams';

  return {
    title: `${examName} | ${displaySlug || SEO_CONFIG.brandName}`,
    description: `Manage exam details, subjects, results, and publishing for ${examName}.`,
  };
}

export default async function ExamDetailRoutePage({ params, searchParams }: Props) {
  const { examRoute } = await params;
  const sp = await searchParams;
  const rawSlug = examRoute?.[0] ? decodeURIComponent(examRoute[0]) : '';
  const rawTab = (sp?.tab || examRoute?.[1] || 'overview').toLowerCase();
  const validTab =
    rawTab === 'subjects' || rawTab === 'preview' || rawTab === 'publish'
      ? rawTab
      : 'overview';

  return <ExamRouteClient examSlug={rawSlug} initialDetailTab={validTab} />;
}
