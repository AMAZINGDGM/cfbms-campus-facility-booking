import { describe, it, expect } from 'vitest';
import {
  createBookingSchema,
  rejectBookingSchema,
  createFacilitySchema,
  updateFacilitySchema,
} from '@/lib/booking/validation';

describe('CFBMS Booking & Facility Validation Schemas', () => {
  const validFacilityId = '11111111-1111-4111-8111-111111111111';
  const futureStart = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const futureEnd = new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString();

  it('accepts a valid future booking payload', () => {
    const result = createBookingSchema.safeParse({
      facility_id: validFacilityId,
      activity_title: 'HIMA IS Weekly Meeting',
      purpose: 'Weekly coordination meeting for campus academic program.',
      participant_count: 25,
      start_at: futureStart,
      end_at: futureEnd,
    });
    expect(result.success).toBe(true);
  });

  it('rejects a booking when end time is earlier than or equal to start time', () => {
    const result = createBookingSchema.safeParse({
      facility_id: validFacilityId,
      activity_title: 'HIMA IS Weekly Meeting',
      purpose: 'Weekly coordination meeting for campus academic program.',
      participant_count: 25,
      start_at: futureEnd,
      end_at: futureStart,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('Start time must be before end time');
    }
  });

  it('rejects a booking in the past', () => {
    const pastStart = new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString();
    const pastEnd = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    const result = createBookingSchema.safeParse({
      facility_id: validFacilityId,
      activity_title: 'Past Event',
      purpose: 'Attempting to reserve a room in the past.',
      participant_count: 10,
      start_at: pastStart,
      end_at: pastEnd,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('future');
    }
  });

  it('requires a rejection reason of at least 5 characters', () => {
    expect(rejectBookingSchema.safeParse({ rejection_reason: 'No' }).success).toBe(false);
    expect(
      rejectBookingSchema.safeParse({
        rejection_reason: 'Facility scheduled for maintenance during requested hours.',
      }).success
    ).toBe(true);
  });

  it('allows only classroom and fablab facility types in facility schemas', () => {
    expect(
      createFacilitySchema.safeParse({
        name: 'Demo Classroom C',
        facility_type: 'classroom',
        location: 'Building A Floor 3',
        capacity: 35,
      }).success
    ).toBe(true);

    expect(
      createFacilitySchema.safeParse({
        name: 'PUCC Computer Lab',
        facility_type: 'pucc',
        location: 'Building B',
        capacity: 40,
      }).success
    ).toBe(false);

    expect(
      updateFacilitySchema.safeParse({
        name: 'Demo FabLab',
        facility_type: 'fablab',
        location: 'Innovation Center',
        capacity: 50,
        is_active: true,
      }).success
    ).toBe(true);
  });
});
