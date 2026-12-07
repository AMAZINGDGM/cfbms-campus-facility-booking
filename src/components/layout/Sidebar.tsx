'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  User,
  ClipboardList,
  History,
  BarChart3,
  LogOut,
  GraduationCap,
  Menu,
  X,
} from 'lucide-react';
import { logout } from '@/lib/auth/actions';
import type { Profile } from '@/types';

const iconMap: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard className="h-5 w-5 flex-shrink-0" />,
  Building2:       <Building2       className="h-5 w-5 flex-shrink-0" />,
  CalendarDays:    <CalendarDays    className="h-5 w-5 flex-shrink-0" />,
  User:            <User            className="h-5 w-5 flex-shrink-0" />,
  ClipboardList:   <ClipboardList   className="h-5 w-5 flex-shrink-0" />,
  History:         <History         className="h-5 w-5 flex-shrink-0" />,
  BarChart3:       <BarChart3       className="h-5 w-5 flex-shrink-0" />,
};

const navByRole = {
  requester: [
    { label: 'Dashboard',   href: '/requester/dashboard',  icon: 'LayoutDashboard' },
    { label: 'Facilities',  href: '/requester/facilities', icon: 'Building2' },
    { label: 'My Bookings', href: '/requester/bookings',   icon: 'CalendarDays' },
    { label: 'Profile',     href: '/requester/profile',    icon: 'User' },
  ],
  administrator: [
    { label: 'Dashboard',        href: '/admin/dashboard',         icon: 'LayoutDashboard' },
    { label: 'Facilities',       href: '/admin/facilities',        icon: 'Building2' },
    { label: 'Booking Requests', href: '/admin/bookings',          icon: 'ClipboardList' },
    { label: 'Booking History',  href: '/admin/bookings/history',  icon: 'History' },
    { label: 'Utilization',      href: '/admin/utilization',       icon: 'BarChart3' },
  ],
};

interface SidebarProps {
  profile: Profile;
}

function isRouteActive(pathname: string, href: string): boolean {
  if (href === '/admin/bookings') {
    return (
      pathname === '/admin/bookings' ||
      (pathname.startsWith('/admin/bookings/') && !pathname.startsWith('/admin/bookings/history'))
    );
  }
  return pathname === href || pathname.startsWith(href + '/');
}

export default function Sidebar({ profile }: SidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const role = profile.role as 'requester' | 'administrator';
  const navItems = navByRole[role] ?? navByRole.requester;

  const sidebarContent = (onNavigate?: () => void) => (
    <>
      {/* Logo / Brand */}
      <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#C6A45C]/20 rounded-lg">
            <GraduationCap className="h-6 w-6 text-[#C6A45C]" />
          </div>
          <div>
            <p className="font-bold text-sm leading-tight">CFBMS</p>
            <p className="text-[10px] text-white/60 leading-tight">President University</p>
          </div>
        </div>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Role badge */}
      <div className="px-6 py-3 border-b border-white/10 flex items-center justify-between">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#C6A45C]/20 text-[#C6A45C] capitalize">
          {role}
        </span>
        <span className="text-[10px] uppercase tracking-wider text-white/40">Portal</span>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = isRouteActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/15 text-white border-l-2 border-[#C6A45C]'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              {iconMap[item.icon]}
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User info + Logout */}
      <div className="px-4 py-4 border-t border-white/10">
        <div className="mb-3 px-2">
          <p className="text-sm font-medium text-white truncate">{profile.full_name}</p>
          <p className="text-xs text-white/60 truncate">{profile.email}</p>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            Sign Out
          </button>
        </form>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Top Header */}
      <div className="lg:hidden bg-[#14233B] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-[#C6A45C]/20 rounded-lg">
            <GraduationCap className="h-5 w-5 text-[#C6A45C]" />
          </div>
          <div>
            <p className="font-bold text-sm leading-tight">CFBMS</p>
            <p className="text-[10px] text-[#C6A45C] capitalize leading-tight">{role}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="p-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] min-h-screen bg-[#14233B] text-white flex flex-col z-10 shadow-xl">
            {sidebarContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 min-h-screen bg-[#14233B] text-white flex-col flex-shrink-0 sticky top-0 h-screen overflow-y-auto">
        {sidebarContent()}
      </aside>
    </>
  );
}
