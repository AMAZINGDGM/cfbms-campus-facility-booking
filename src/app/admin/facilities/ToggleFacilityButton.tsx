'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toggleFacilityActive } from '@/lib/facilities/actions';

interface Props {
  facilityId: string;
  isActive: boolean;
}

export default function ToggleFacilityButton({ facilityId, isActive }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    setError(null);
    startTransition(async () => {
      const result = await toggleFacilityActive(facilityId, !isActive);
      if (result?.error) {
        setError(result.error);
      } else {
        router.refresh();
      }
    });
  }

  return (
    <div className="inline-flex flex-col items-end">
      <button
        type="button"
        onClick={handleToggle}
        disabled={isPending}
        className={`inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg transition-colors disabled:opacity-50 ${
          isActive
            ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
            : 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
        }`}
      >
        {isPending ? 'Updating…' : isActive ? 'Deactivate' : 'Activate'}
      </button>
      {error && (
        <span className="text-[10px] text-red-600 mt-1">{error}</span>
      )}
    </div>
  );
}
