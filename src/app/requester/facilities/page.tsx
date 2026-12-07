import DashboardLayout from '@/components/layout/DashboardLayout';
import { getActiveFacilities } from '@/lib/facilities/queries';
import FacilitiesCatalog from './FacilitiesCatalog';
import type { Facility } from '@/types';

export default async function FacilitiesPage() {
  const facilities = await getActiveFacilities();

  return (
    <DashboardLayout title="Facility Catalog">
      <p className="text-sm text-gray-500 mb-6">
        Browse available campus Classrooms and FabLab spaces. Filter by category or search to find the right room for your activity.
      </p>
      <FacilitiesCatalog facilities={(facilities ?? []) as Facility[]} />
    </DashboardLayout>
  );
}
