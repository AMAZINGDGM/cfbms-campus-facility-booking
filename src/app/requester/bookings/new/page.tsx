import DashboardLayout from '@/components/layout/DashboardLayout';
import { getActiveFacilities } from '@/lib/facilities/queries';
import NewBookingForm from './NewBookingForm';
import type { Facility } from '@/types';

interface SearchParams {
  facilityId?: string;
  facility_id?: string;
}

interface PageProps {
  searchParams?: Promise<SearchParams>;
}

export default async function NewBookingPage(props: PageProps) {
  const sp = (await props.searchParams) ?? {};
  const initialFacilityId = sp.facilityId ?? sp.facility_id ?? '';
  const facilities = await getActiveFacilities();

  return (
    <DashboardLayout title="New Booking Request">
      <NewBookingForm
        facilities={(facilities ?? []) as Facility[]}
        initialFacilityId={initialFacilityId}
      />
    </DashboardLayout>
  );
}
