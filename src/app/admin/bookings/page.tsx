import DashboardLayout from '@/components/layout/DashboardLayout';
import { requireAdmin } from '@/lib/auth/guards';
import { getAllBookings } from '@/lib/booking/queries';
import { getAllFacilities } from '@/lib/facilities/queries';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import BookingActions from './BookingActions';
import Link from 'next/link';
import { ClipboardList } from 'lucide-react';
import { format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { CAMPUS_TIMEZONE } from '@/lib/constants';
import type { BookingStatus, BookingFilters } from '@/types';

interface SearchParams {
  status?: string;
  facility_id?: string;
  search?: string;
}

interface PageProps {
  searchParams: Promise<SearchParams>;
}

export default async function AdminBookingsPage(props: PageProps) {
  await requireAdmin();
  const sp = await props.searchParams;

  const filters: BookingFilters = {
    status: (sp.status as BookingStatus | undefined) || undefined,
    facility_id: sp.facility_id || undefined,
    search: sp.search || undefined,
  };

  const [bookings, facilities] = await Promise.all([
    getAllBookings(filters),
    getAllFacilities(),
  ]);

  function fmtDate(dt: string) {
    return format(toZonedTime(new Date(dt), CAMPUS_TIMEZONE), 'dd MMM yyyy');
  }

  function fmtTime(dt: string) {
    return format(toZonedTime(new Date(dt), CAMPUS_TIMEZONE), 'HH:mm');
  }

  return (
    <DashboardLayout title="Booking Requests">
      {/* Quick Status Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {[
          { label: 'All Requests', value: '' },
          { label: 'Pending Queue', value: 'pending' },
          { label: 'Approved', value: 'approved' },
          { label: 'Rejected', value: 'rejected' },
        ].map((tab) => {
          const active = (sp.status ?? '') === tab.value;
          const href = tab.value ? `/admin/bookings?status=${tab.value}` : '/admin/bookings';
          return (
            <Link
              key={tab.label}
              href={href}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                active
                  ? 'bg-[#14233B] text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Filter bar */}
      <form
        method="GET"
        className="flex flex-wrap items-center gap-3 mb-6 bg-white p-4 rounded-xl border border-gray-200 shadow-sm"
      >
        <select
          name="status"
          defaultValue={sp.status ?? ''}
          aria-label="Filter by Status"
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-[#202938] bg-white focus:outline-none focus:ring-2 focus:ring-[#14233B]"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          name="facility_id"
          defaultValue={sp.facility_id ?? ''}
          aria-label="Filter by Facility"
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-[#202938] bg-white focus:outline-none focus:ring-2 focus:ring-[#14233B]"
        >
          <option value="">All Facilities</option>
          {facilities?.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
        <input
          name="search"
          type="text"
          defaultValue={sp.search ?? ''}
          placeholder="Search activity or purpose…"
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-[#202938] bg-white focus:outline-none focus:ring-2 focus:ring-[#14233B] w-full sm:w-64"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-[#14233B] text-white text-sm font-medium rounded-lg hover:bg-[#1a2d4d] transition-colors"
        >
          Filter
        </button>
        {(sp.status || sp.facility_id || sp.search) && (
          <Link
            href="/admin/bookings"
            className="px-4 py-2 border border-gray-300 text-sm text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Clear
          </Link>
        )}
      </form>

      {!bookings || bookings.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-14 w-14" />}
          title="No bookings found"
          description="No booking requests match the current filters."
        />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Activity &amp; Purpose</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Requester</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Facility &amp; Capacity</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Schedule (WIB)</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-50">
                {bookings.map((b) => {
                  const requester = b.requester as { full_name?: string; email?: string } | null;
                  const facility = b.facility as { name?: string; capacity?: number } | null;
                  return (
                    <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 min-w-[200px]">
                        <p className="text-sm font-medium text-[#202938]">{b.activity_title}</p>
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2 max-w-xs">{b.purpose}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-[#202938]">{requester?.full_name ?? '—'}</p>
                        <p className="text-xs text-gray-400">{requester?.email ?? ''}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-[#202938]">{facility?.name ?? '—'}</p>
                        <p className="text-xs text-gray-500">
                          {b.participant_count} / {facility?.capacity ?? '?'} capacity
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-gray-700">{fmtDate(b.start_at)}</p>
                        <p className="text-xs text-gray-500">
                          {fmtTime(b.start_at)} – {fmtTime(b.end_at)} WIB
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge status={b.status} />
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-3">
                          {b.status === 'pending' && (
                            <BookingActions bookingId={b.id} compact />
                          )}
                          <Link
                            href={`/admin/bookings/${b.id}`}
                            className="text-sm text-[#14233B] hover:underline font-medium"
                          >
                            Details
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
