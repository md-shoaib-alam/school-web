export const dynamic = 'force-dynamic';

import { Metadata } from 'next';
import { SEO_CONFIG } from '@/lib/seo/config';
import { RoleEditorPage } from '@/components/screens/admin/roles/RoleEditorPage';

export const metadata: Metadata = {
  title: `Edit Role | ${SEO_CONFIG.brandName}`,
  description: 'Update role details and permissions.',
};

export default async function EditRolePage({
  params,
}: {
  params: Promise<{ slug: string; roleId: string }>;
}) {
  const { roleId } = await params;
  return <RoleEditorPage mode="edit" roleId={decodeURIComponent(roleId)} />;
}
