import type { Metadata } from 'next';
import { getClubData } from '@/lib/club-store';
import AdminDashboard from '@/components/AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Administration du club',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const data = await getClubData();
  return <AdminDashboard initialData={data} />;
}
