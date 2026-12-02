'use client';

import { usePathname } from 'next/navigation';
import { Bell, LogOut } from 'lucide-react';
import { getInitials } from '@/lib/utils';
import { AdminUser } from '@/types';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Executive Dashboard',
  '/orders': 'Order Management',
  '/dealers': 'Dealer & Wholesale Partners',
  '/service': 'Service & AMC Desk',
  '/products': 'Product Catalog',
  '/customers': 'Customer Directory',
};

interface HeaderProps {
  adminUser: AdminUser | null;
  onLogout: () => void;
}

export default function Header({ adminUser, onLogout }: HeaderProps) {
  const pathname = usePathname();

  const pageTitle =
    Object.entries(pageTitles).find(([key]) => pathname.startsWith(key))?.[1] ||
    'AquaPure Admin';

  return (
    <header className="sticky top-0 z-20 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#E6E2DA]">
      <div className="flex items-center justify-between px-8 h-[72px]">
        {/* Page Title */}
        <div>
          <h2 className="text-xl font-extrabold text-[#0A192F] tracking-tight">
            {pageTitle}
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3.5">
          {/* Live Status Pill */}
          <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E6E2DA]">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <span className="text-xs font-bold text-[#0A192F]">LIVE OPERATIONS</span>
          </div>

          {/* Notification bell */}
          <button className="relative p-2.5 text-[#0A192F] bg-white border border-[#E6E2DA] hover:bg-[#FAF8F5] rounded-full transition-colors">
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-600 rounded-full" />
          </button>

          {/* Admin avatar + name */}
          <div className="flex items-center gap-2.5 pl-3.5 border-l border-[#E6E2DA]">
            <div className="flex items-center justify-center w-9 h-9 bg-[#0A192F] text-[#FAF9F6] rounded-full text-xs font-bold">
              {adminUser ? getInitials(adminUser.name) : 'AD'}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-[#0A192F] leading-tight">
                {adminUser?.name || 'Admin'}
              </p>
              <p className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">
                {adminUser?.role || 'Administrator'}
              </p>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={onLogout}
            title="Sign out"
            className="p-2.5 text-slate-500 hover:text-red-600 bg-white border border-[#E6E2DA] hover:bg-red-50 rounded-full transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
