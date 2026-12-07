import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getBookingsForFacility } from '@/lib/booking/queries';

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const facilityId = searchParams.get('facilityId');
  const date = searchParams.get('date');

  if (!facilityId || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: 'Valid facilityId and date (YYYY-MM-DD) are required' },
      { status: 400 }
    );
  }

  const dayStart = `${date}T00:00:00+07:00`;
  const dayEnd = `${date}T23:59:59.999+07:00`;

  try {
    const bookings = await getBookingsForFacility(facilityId, dayStart, dayEnd);
    return NextResponse.json({ bookings: bookings ?? [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load availability';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
