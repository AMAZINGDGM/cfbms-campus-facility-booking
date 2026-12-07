import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { getBookingsForRequester } from '@/lib/booking/queries';
import MyBookingsList from './MyBookingsList';
import type { Booking } from '@/types';

export default async function MyBookingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const bookings = await getBookingsForRequester(user.id);

  return (
    <DashboardLayout title="My Bookings">
      <MyBookingsList bookings={(bookings ?? []) as Booking[]} />
    </DashboardLayout>
  );
}
