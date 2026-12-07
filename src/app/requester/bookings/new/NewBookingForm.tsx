'use client';

import { useState, useEffect, useTransition, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { Calendar, Clock, MapPin, Users, Info, AlertCircle } from 'lucide-react';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { createBooking } from '@/lib/booking/actions';
import { CAMPUS_TIMEZONE } from '@/lib/constants';
import type { Facility } from '@/types';

interface OccupiedSlot {
  id: string;
  activity_title: string;
  start_at: string;
  end_at: string;
  status: string;
}

interface NewBookingFormProps {
  facilities: Facility[];
  initialFacilityId?: string;
}

export default function NewBookingForm({
  facilities,
  initialFacilityId = '',
}: NewBookingFormProps) {
  const router = useRouter();
  const validInitialId = facilities.some((f) => f.id === initialFacilityId)
    ? initialFacilityId
    : '';

  const nowJakartaDate = new Date()
    .toLocaleString('en-CA', { timeZone: CAMPUS_TIMEZONE })
    .split(',')[0];

  const [facilityId, setFacilityId] = useState(validInitialId);
  const [activityTitle, setActivityTitle] = useState('');
  const [purpose, setPurpose] = useState('');
  const [participantCount, setParticipantCount] = useState('');
  const [bookingDate, setBookingDate] = useState(nowJakartaDate);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');

  const [scheduleResult, setScheduleResult] = useState<{
    key: string;
    slots: OccupiedSlot[];
    error: string | null;
  } | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  const selectedFacility = useMemo(
    () => facilities.find((f) => f.id === facilityId) ?? null,
    [facilities, facilityId]
  );

  const parsedParticipants = Number(participantCount);
  const exceedsCapacity =
    Boolean(selectedFacility) &&
    participantCount !== '' &&
    !Number.isNaN(parsedParticipants) &&
    parsedParticipants > (selectedFacility?.capacity ?? 0);

  const queryKey =
    facilityId && bookingDate ? `${facilityId}|${bookingDate}` : null;
  const loadingSlots = Boolean(queryKey) && scheduleResult?.key !== queryKey;
  const occupiedSlots =
    queryKey && scheduleResult?.key === queryKey ? scheduleResult.slots : [];
  const slotsError =
    queryKey && scheduleResult?.key === queryKey ? scheduleResult.error : null;

  useEffect(() => {
    if (!queryKey || !facilityId || !bookingDate) {
      return;
    }

    let cancelled = false;

    fetch(
      `/api/bookings/availability?facilityId=${encodeURIComponent(
        facilityId
      )}&date=${encodeURIComponent(bookingDate)}`
    )
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to check availability');
        return json;
      })
      .then((json) => {
        if (!cancelled) {
          setScheduleResult({
            key: queryKey,
            slots: json.bookings ?? [],
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setScheduleResult({
            key: queryKey,
            slots: [],
            error: err instanceof Error ? err.message : 'Unable to load schedule',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [queryKey, facilityId, bookingDate]);

  function formatTimeWIB(iso: string) {
    return format(toZonedTime(new Date(iso), CAMPUS_TIMEZONE), 'HH:mm');
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!facilityId) {
      setError('Please select a campus facility.');
      return;
    }
    if (!bookingDate || !startTime || !endTime) {
      setError('Please provide the booking date, start time, and end time.');
      return;
    }

    const startIso = `${bookingDate}T${startTime}:00+07:00`;
    const endIso = `${bookingDate}T${endTime}:00+07:00`;

    if (new Date(startIso) >= new Date(endIso)) {
      setError('End time must be strictly later than start time.');
      return;
    }

    if (new Date(startIso) <= new Date()) {
      setError('Booking start time must be in the future.');
      return;
    }

    if (selectedFacility && parsedParticipants > selectedFacility.capacity) {
      setError(
        `Participant count (${parsedParticipants}) exceeds ${selectedFacility.name} maximum capacity of ${selectedFacility.capacity}.`
      );
      return;
    }

    const formData = new FormData();
    formData.set('facility_id', facilityId);
    formData.set('activity_title', activityTitle.trim());
    formData.set('purpose', purpose.trim());
    formData.set('participant_count', participantCount);
    formData.set('start_at', startIso);
    formData.set('end_at', endIso);

    startTransition(async () => {
      const result = await createBooking(formData);
      if (result?.error) {
        setError(result.error);
      } else {
        setSuccess(true);
        setTimeout(() => router.push('/requester/bookings'), 1500);
      }
    });
  }

  if (success) {
    return (
      <div className="max-w-xl">
        <Alert variant="success">
          <strong>Booking submitted successfully!</strong> Your request is now{' '}
          <span className="font-semibold">Pending</span> administrator review. Redirecting to My Bookings…
        </Alert>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* Left 2 Columns: Booking Form */}
      <div className="lg:col-span-2">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 text-sm text-amber-800 flex items-start gap-2.5">
          <Info className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <strong>Approval Required:</strong> All booking requests enter{' '}
            <span className="font-semibold">Pending</span> status for Academic Administration review.
            Submitting does not guarantee approval until confirmed by an Administrator.
          </div>
        </div>

        {error && (
          <Alert variant="error" className="mb-5">
            <div>
              <p className="font-semibold">Unable to Submit Booking</p>
              <p className="mt-0.5">{error}</p>
            </div>
          </Alert>
        )}

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Facility Selector */}
            <div>
              <label
                htmlFor="facility_id"
                className="block text-sm font-medium text-[#202938] mb-1"
              >
                Facility / Room <span className="text-red-500">*</span>
              </label>
              <select
                id="facility_id"
                name="facility_id"
                required
                value={facilityId}
                onChange={(e) => setFacilityId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-[#202938] bg-white focus:outline-none focus:ring-2 focus:ring-[#14233B] focus:border-transparent"
              >
                <option value="">Select an active room…</option>
                {facilities.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.facility_type === 'fablab' ? 'FabLab' : 'Classroom'} — Max {f.capacity} people)
                  </option>
                ))}
              </select>
            </div>

            {/* Selected Facility Info Banner */}
            {selectedFacility && (
              <div className="p-4 rounded-lg bg-[#F4F6FA] border border-gray-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-[#14233B]">
                      {selectedFacility.name}
                    </p>
                    <Badge status={selectedFacility.facility_type} />
                  </div>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <MapPin className="h-3.5 w-3.5 text-gray-400" />
                    {selectedFacility.location}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-lg border border-gray-200 text-xs font-medium text-[#202938]">
                  <Users className="h-3.5 w-3.5 text-[#C6A45C]" />
                  Max Capacity: <strong>{selectedFacility.capacity}</strong>
                </div>
              </div>
            )}

            {/* Activity Title */}
            <Input
              label="Activity / Event Title *"
              name="activity_title"
              value={activityTitle}
              onChange={(e) => setActivityTitle(e.target.value)}
              placeholder="e.g., HIMA IS Weekly Meeting, AI & Robotics Workshop"
              required
              minLength={3}
              maxLength={200}
            />

            {/* Purpose */}
            <Textarea
              label="Booking Purpose & Description *"
              name="purpose"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Describe the planned agenda, organizer, and purpose (at least 10 characters)"
              required
              minLength={10}
              maxLength={1000}
              rows={4}
            />

            {/* Participant Count */}
            <div>
              <Input
                label="Number of Participants *"
                type="number"
                name="participant_count"
                value={participantCount}
                onChange={(e) => setParticipantCount(e.target.value)}
                placeholder="e.g., 25"
                required
                min={1}
                error={
                  exceedsCapacity && selectedFacility
                    ? `Exceeds maximum capacity of ${selectedFacility.capacity} people`
                    : undefined
                }
                helperText={
                  selectedFacility
                    ? `Maximum allowed for ${selectedFacility.name}: ${selectedFacility.capacity} participants`
                    : 'Must not exceed the selected facility capacity'
                }
              />
            </div>

            {/* Date and Time Range */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Booking Date *"
                type="date"
                name="booking_date"
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                required
                min={nowJakartaDate}
                id="booking_date"
              />
              <Input
                label="Start Time (WIB) *"
                type="time"
                name="start_time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
                id="start_time"
              />
              <Input
                label="End Time (WIB) *"
                type="time"
                name="end_time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
                id="end_time"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" size="lg" isLoading={isPending}>
                {isPending ? 'Submitting...' : 'Submit Booking Request'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="lg"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Right Column: Room Availability Schedule Panel */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 bg-[#14233B] text-white flex items-center gap-2">
          <Calendar className="h-5 w-5 text-[#C6A45C]" />
          <div>
            <h2 className="text-sm font-semibold">Room Availability Schedule</h2>
            <p className="text-[11px] text-white/70">
              Occupied slots for selected room &amp; date
            </p>
          </div>
        </div>

        <div className="p-5">
          {!facilityId || !bookingDate ? (
            <div className="text-center py-6 text-sm text-gray-400">
              Select a room and booking date to view occupied time slots.
            </div>
          ) : loadingSlots ? (
            <LoadingSpinner size="sm" text="Checking schedule..." />
          ) : slotsError ? (
            <div className="flex items-start gap-2 text-xs text-red-600 bg-red-50 p-3 rounded-lg">
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>{slotsError}</span>
            </div>
          ) : occupiedSlots.length === 0 ? (
            <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-xs text-green-800">
              <p className="font-semibold mb-1">No occupied slots shown for {bookingDate}</p>
              <p className="text-green-700 leading-relaxed">
                You have no existing reservations for this room on this date. Adjacent
                reservations (e.g. ending at 11:00 and starting at 11:00) are permitted,
                and overlapping reservations across all users are automatically checked
                upon submission.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-gray-500">
                Occupied slots on <strong>{bookingDate}</strong> (WIB):
              </p>
              {occupiedSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="p-3 rounded-lg border border-gray-200 bg-gray-50 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#14233B]">
                      <Clock className="h-3.5 w-3.5 text-[#C6A45C]" />
                      {formatTimeWIB(slot.start_at)} – {formatTimeWIB(slot.end_at)} WIB
                    </div>
                    <p className="text-xs text-gray-600 mt-1 truncate">
                      {slot.activity_title}
                    </p>
                  </div>
                  <Badge status={slot.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
