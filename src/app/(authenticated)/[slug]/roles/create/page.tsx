export const dynamic = 'force-dynamic';

import { Metadata } from 'next';
import { SEO_CONFIG } from '@/lib/seo/config';
import { RoleEditorPage } from '@/components/screens/admin/roles/RoleEditorPage';

export const metadata: Metadata = {
  title: `Create Role | ${SEO_CONFIG.brandName}`,
  description: 'Create a new custom role with granular permissions.',
};

export default function CreateRolePage() {
  return <RoleEditorPage mode="create" />;
}
