import DashboardLayout from '@/components/layout/DashboardLayout';
import StatsCard from '@/components/ui/StatsCard';
import Badge from '@/components/ui/Badge';
import { requireAdmin } from '@/lib/auth/guards';
import { getDashboardStats, getRecentBookings, getAllBookings } from '@/lib/booking/queries';
import { Building2, ClipboardList, CheckCircle, Clock, XCircle } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { CAMPUS_TIMEZONE } from '@/lib/constants';

export default async function AdminDashboard() {
  await requireAdmin();

  const [stats, recent, pendingList] = await Promise.all([
    getDashboardStats(),
    getRecentBookings(8),
    getAllBookings({ status: 'pending' }),
  ]);

  const latestPending = pendingList?.slice(0, 5) ?? [];

  function fmt(dt: string) {
    return format(toZonedTime(new Date(dt), CAMPUS_TIMEZONE), 'dd MMM yyyy, HH:mm');
  }

  return (
    <DashboardLayout title="Administrator Dashboard">
      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatsCard label="Active Facilities" value={stats.totalFacilities} icon={<Building2 className="h-6 w-6" />} />
        <StatsCard label="Total Bookings" value={stats.totalBookings} icon={<ClipboardList className="h-6 w-6" />} />
        <StatsCard label="Pending Requests" value={stats.pendingRequests} icon={<Clock className="h-6 w-6" />} highlight />
        <StatsCard label="Approved" value={stats.approvedBookings} icon={<CheckCircle className="h-6 w-6" />} />
        <StatsCard label="Rejected" value={stats.rejectedBookings} icon={<XCircle className="h-6 w-6" />} />
      </div>

      {/* Pending Alert Banner */}
      {stats.pendingRequests > 0 && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <Clock className="h-5 w-5 text-amber-600 mt-0.5 sm:mt-0 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-800">
                {stats.pendingRequests} pending booking request{stats.pendingRequests !== 1 ? 's' : ''} awaiting review
              </p>
              <p className="text-xs text-amber-700">
                Review facility availability and approve or reject requests promptly.
              </p>
            </div>
          </div>
          <Link
            href="/admin/bookings?status=pending"
            className="inline-flex items-center justify-center px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-lg hover:bg-amber-700 transition-colors whitespace-nowrap"
          >
            Review Pending Queue
          </Link>
        </div>
      )}

      {/* Pending Queue Preview */}
      {latestPending.length > 0 && (
        <div className="bg-white rounded-xl border border-[#C6A45C]/40 shadow-sm mb-6">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#202938]">
              Latest Pending Requests
            </h2>
            <Link
              href="/admin/bookings?status=pending"
              className="text-sm text-[#14233B] hover:underline whitespace-nowrap"
            >
              Open Queue →
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {latestPending.map((b) => (
              <div
                key={b.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-gray-50 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-[#202938] truncate">
                      {b.activity_title}
                    </p>
                    <Badge status={b.status} />
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {(b.requester as { full_name?: string })?.full_name ?? 'Requester'} ·{' '}
                    {(b.facility as { name?: string })?.name ?? 'Facility'} · {fmt(b.start_at)} WIB
                  </p>
                </div>
                <Link
                  href={`/admin/bookings/${b.id}`}
                  className="inline-flex items-center justify-center px-3.5 py-1.5 bg-[#14233B] text-white text-xs font-medium rounded-lg hover:bg-[#1a2d4d] transition-colors whitespace-nowrap self-start sm:self-center"
                >
                  Review &amp; Decide
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent activity */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#202938]">Recent Booking Activity</h2>
          <Link href="/admin/bookings" className="text-sm text-[#14233B] hover:underline">
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-50">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Activity</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Requester</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Facility</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Start</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-50">
              {!recent || recent.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-400">
                    No bookings recorded yet.
                  </td>
                </tr>
              ) : (
                recent.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-[#202938]">{b.activity_title}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{(b.requester as { full_name: string })?.full_name ?? '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{(b.facility as { name: string })?.name ?? '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">{fmt(b.start_at)}</td>
                    <td className="px-6 py-4"><Badge status={b.status} /></td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <Link href={`/admin/bookings/${b.id}`} className="text-sm text-[#14233B] hover:underline font-medium">
                        Review
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
