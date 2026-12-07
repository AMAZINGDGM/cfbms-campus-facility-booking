'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Building2, MapPin, Search, Users, CalendarPlus, ArrowRight } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import type { Facility } from '@/types';

interface FacilitiesCatalogProps {
  facilities: Facility[];
}

type CategoryFilter = 'all' | 'classroom' | 'fablab';

export default function FacilitiesCatalog({ facilities }: FacilitiesCatalogProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return facilities.filter((f) => {
      if (category !== 'all' && f.facility_type !== category) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.location.toLowerCase().includes(q) ||
        (f.description?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [facilities, search, category]);

  const counts = useMemo(
    () => ({
      all: facilities.length,
      classroom: facilities.filter((f) => f.facility_type === 'classroom').length,
      fablab: facilities.filter((f) => f.facility_type === 'fablab').length,
    }),
    [facilities]
  );

  return (
    <div>
      {/* Search & Category Filter Controls */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search rooms by name or location..."
            aria-label="Search facilities"
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm text-[#202938] bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#14233B] focus:border-transparent"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: 'all', label: `All (${counts.all})` },
              { key: 'classroom', label: `Classrooms (${counts.classroom})` },
              { key: 'fablab', label: `FabLab (${counts.fablab})` },
            ] as const
          ).map((tab) => {
            const active = category === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCategory(tab.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#14233B] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Summary */}
      <p className="text-xs text-gray-500 mb-4">
        Showing {filtered.length} of {facilities.length} active campus facilit{facilities.length === 1 ? 'y' : 'ies'}
      </p>

      {/* Catalog Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-14 w-14" />}
          title="No matching facilities"
          description={
            facilities.length === 0
              ? 'There are currently no active facilities available for booking.'
              : 'No facilities match your current search or category filter.'
          }
          action={
            (search || category !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('all');
                }}
                className="px-4 py-2 text-sm font-medium text-[#14233B] border border-[#14233B] rounded-lg hover:bg-gray-50"
              >
                Reset Filters
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((facility) => (
            <div
              key={facility.id}
              className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden"
            >
              {/* Color header */}
              <div
                className={`h-2.5 ${
                  facility.facility_type === 'fablab' ? 'bg-purple-600' : 'bg-[#14233B]'
                }`}
              />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="text-base font-semibold text-[#202938] leading-tight">
                    {facility.name}
                  </h3>
                  <Badge status={facility.facility_type} />
                </div>

                {facility.description ? (
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2 flex-1">
                    {facility.description}
                  </p>
                ) : (
                  <p className="text-sm text-gray-400 italic mb-4 flex-1">
                    Available for campus reservation requests.
                  </p>
                )}

                <div className="space-y-1.5 mb-5">
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <MapPin className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{facility.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Users className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                    <span>Capacity: <strong>{facility.capacity} people</strong></span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/requester/facilities/${facility.id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-[#14233B]"
                  >
                    Availability <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/requester/bookings/new?facilityId=${facility.id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#14233B] text-white text-xs font-medium rounded-lg hover:bg-[#1a2d4d] transition-colors"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    Book This Room
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
