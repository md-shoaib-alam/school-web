export const dynamic = 'force-dynamic';

import { Metadata } from 'next';
import TenantScreenDispatcherClient from '../../tenant-screen-dispatcher';

type Props = {
  params: Promise<{ slug: string; screen: string; detail: string; rest: string[] }>;
};

const titleCase = (value: string) =>
  value
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const YEAR_SHAPED = /^20\d{2}-\d{2,4}$/;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, screen, detail, rest } = await params;
  const isYear = YEAR_SHAPED.test(screen);
  const actualScreen = isYear ? detail : screen;
  const tail = isYear ? rest : [detail, ...rest];

  const displaySlug = titleCase(slug);
  const displayScreen = titleCase(actualScreen);
  const displayDetail = tail.length > 0 ? decodeURIComponent(tail[tail.length - 1]!) : '';

  return {
    title: displayDetail
      ? `${displayDetail} - ${displayScreen} | ${displaySlug} | SchoolSaaS`
      : `${displayScreen} | ${displaySlug} | SchoolSaaS`,
    description: `Manage ${displayScreen} for ${displaySlug}.`,
  };
}

export default function TenantScreenRestDispatcher() {
  return <TenantScreenDispatcherClient />;
}
