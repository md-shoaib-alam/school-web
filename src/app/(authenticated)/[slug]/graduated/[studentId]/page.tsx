export const dynamic = 'force-dynamic';

import { Metadata } from 'next';
import { SEO_CONFIG } from '@/lib/seo/config';
import { GraduatedStudentClient } from './graduated-student-client';

type Props = {
  params: Promise<{ slug: string; studentId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const displaySlug = slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return {
    title: `Graduated Student | ${displaySlug || SEO_CONFIG.brandName}`,
    description: `View graduated student profile and records.`,
  };
}

export default async function GraduatedStudentPage({ params }: Props) {
  const { studentId } = await params;
  return <GraduatedStudentClient studentId={decodeURIComponent(studentId)} />;
}
