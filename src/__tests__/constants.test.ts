import { describe, it, expect } from 'vitest';
import { APP_NAME, FACILITY_TYPES, BOOKING_STATUSES } from '@/lib/constants';

describe('CFBMS MVP Constants', () => {
  it('uses CFBMS application name', () => {
    expect(APP_NAME).toBe('CFBMS');
  });

  it('supports only classroom and fablab facility categories', () => {
    const values = FACILITY_TYPES.map((t) => t.value);
    expect(values).toEqual(['classroom', 'fablab']);
  });

  it('defines pending, approved, and rejected booking statuses', () => {
    const statuses = BOOKING_STATUSES.map((s) => s.value);
    expect(statuses).toEqual(['pending', 'approved', 'rejected']);
  });
});