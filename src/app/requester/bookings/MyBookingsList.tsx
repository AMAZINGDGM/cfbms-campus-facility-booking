'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { CalendarDays, MapPin, Users, AlertTriangle } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import { CAMPUS_TIMEZONE } from '@/lib/constants';
import type { Booking, BookingStatus } from '@/types';

interface MyBookingsListProps {
  bookings: Booking[];
}

type FilterTab = 'all' | BookingStatus;

export default function MyBookingsList({ bookings }: MyBookingsListProps) {
  const [statusFilter, setStatusFilter] = useState<FilterTab>('all');

  const counts = useMemo(
    () => ({
      all: bookings.length,
      pending: bookings.filter((b) => b.status === 'pending').length,
      approved: bookings.filter((b) => b.status === 'approved').length,
      rejected: bookings.filter((b) => b.status === 'rejected').length,
    }),
    [bookings]
  );

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

  function fmtDate(dt: string) {
    return format(toZonedTime(new Date(dt), CAMPUS_TIMEZONE), 'dd MMM yyyy');
  }

  function fmtTime(dt: string) {
    return format(toZonedTime(new Date(dt), CAMPUS_TIMEZONE), 'HH:mm');
  }

  return (
    <div>
      {/* Top Bar: Filter Tabs + New Booking CTA */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: 'all', label: `All (${counts.all})` },
              { key: 'pending', label: `Pending (${counts.pending})` },
              { key: 'approved', label: `Approved (${counts.approved})` },
              { key: 'rejected', label: `Rejected (${counts.rejected})` },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#14233B] text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <Link
          href="/requester/bookings/new"
          className="inline-flex items-center justify-center px-4 py-2 bg-[#14233B] text-white text-sm font-medium rounded-lg hover:bg-[#1a2d4d] transition-colors whitespace-nowrap"
        >
          + New Booking
        </Link>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-14 w-14" />}
          title={
            bookings.length === 0
              ? 'No bookings yet'
              : `No ${statusFilter} bookings`
          }
          description={
            bookings.length === 0
              ? "You haven't submitted any booking requests. Browse facilities to get started."
              : 'Try selecting a different status filter to view your other bookings.'
          }
          action={
            bookings.length === 0 ? (
              <Link
                href="/requester/facilities"
                className="inline-flex items-center px-4 py-2 bg-[#14233B] text-white text-sm font-medium rounded-lg hover:bg-[#1a2d4d]"
              >
                Browse Facilities
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="inline-flex items-center px-4 py-2 border border-[#14233B] text-[#14233B] text-sm font-medium rounded-lg hover:bg-gray-50"
              >
                Show All Bookings
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => {
            const facility = b.facility as
              | { name?: string; location?: string; facility_type?: string }
              | undefined;
            return (
              <div
                key={b.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:border-gray-300 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-semibold text-[#202938]">
                        {b.activity_title}
                      </h3>
                      <Badge status={b.status} />
                    </div>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {b.purpose}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-gray-400" />
                        <strong className="text-gray-700">
                          {facility?.name ?? '—'}
                        </strong>
                        {facility?.location ? ` (${facility.location})` : ''}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-gray-400" />
                        {fmtDate(b.start_at)} · {fmtTime(b.start_at)} –{' '}
                        {fmtTime(b.end_at)} WIB
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-gray-400" />
                        {b.participant_count} participants
                      </span>
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    <Link
                      href={`/requester/bookings/${b.id}`}
                      className="inline-flex items-center px-3.5 py-2 border border-gray-300 text-xs font-medium text-[#14233B] rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>

                {/* Prominent Admin Rejection Reason Callout */}
                {b.status === 'rejected' && b.rejection_reason && (
                  <div className="mt-4 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5">
                    <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-red-800">
                      <span className="font-semibold">Administrator Rejection Reason: </span>
                      <span>{b.rejection_reason}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
