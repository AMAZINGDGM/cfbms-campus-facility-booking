import DashboardLayout from '@/components/layout/DashboardLayout';
import { requireAdmin } from '@/lib/auth/guards';
import NewFacilityForm from './NewFacilityForm';

export default async function NewFacilityPage() {
  await requireAdmin();

  return (
    <DashboardLayout title="Add New Facility">
      <NewFacilityForm />
    </DashboardLayout>
  );
}
