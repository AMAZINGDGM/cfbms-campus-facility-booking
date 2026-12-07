import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import FacilitiesCatalog from '@/app/requester/facilities/FacilitiesCatalog';
import Badge from '@/components/ui/Badge';
import type { Facility } from '@/types';

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: React.ReactNode;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const demoFacilities: Facility[] = [
  {
    id: 'fac-1',
    name: 'Demo Classroom A',
    facility_type: 'classroom',
    description: 'Standard classroom for academic meetings.',
    location: 'Building A, Room 101',
    capacity: 40,
    is_active: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'fac-2',
    name: 'Demo FabLab',
    facility_type: 'fablab',
    description: 'Collaborative workshop space.',
    location: 'Innovation Center, Ground Floor',
    capacity: 50,
    is_active: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
];

describe('CFBMS UI Components', () => {
  it('renders booking status badges cleanly', () => {
    render(
      <div>
        <Badge status="pending" />
        <Badge status="approved" />
        <Badge status="rejected" />
      </div>
    );
    expect(screen.getByText('pending')).toBeInTheDocument();
    expect(screen.getByText('approved')).toBeInTheDocument();
    expect(screen.getByText('rejected')).toBeInTheDocument();
  });

  it('filters facilities by category and search in FacilitiesCatalog', () => {
    render(<FacilitiesCatalog facilities={demoFacilities} />);

    expect(screen.getByText('Demo Classroom A')).toBeInTheDocument();
    expect(screen.getByText('Demo FabLab')).toBeInTheDocument();

    // Filter by FabLab category
    fireEvent.click(screen.getByRole('button', { name: /FabLab/i }));
    expect(screen.queryByText('Demo Classroom A')).not.toBeInTheDocument();
    expect(screen.getByText('Demo FabLab')).toBeInTheDocument();

    // Reset to All and search by room name
    fireEvent.click(screen.getByRole('button', { name: /All/i }));
    const searchInput = screen.getByLabelText('Search facilities');
    fireEvent.change(searchInput, { target: { value: 'Building A' } });
    expect(screen.getByText('Demo Classroom A')).toBeInTheDocument();
    expect(screen.queryByText('Demo FabLab')).not.toBeInTheDocument();
  });
});
