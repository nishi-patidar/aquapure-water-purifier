'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  Wrench,
  Package,
  UserCheck,
  Droplets,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Orders', href: '/orders', icon: ShoppingCart },
  { label: 'Dealers', href: '/dealers', icon: UserCheck },
  { label: 'Service', href: '/service', icon: Wrench },
  { label: 'Products', href: '/products', icon: Package },
  { label: 'Customers', href: '/customers', icon: Users },
];

interface SidebarProps {
  onLogout: () => void;
}

export default function Sidebar({ onLogout }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col h-screen w-64 bg-[#0A192F] text-[#FAF9F6] fixed left-0 top-0 z-30 border-r border-white/10">
      {/* Brand Wordmark */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
        <div className="flex items-center justify-center w-10 h-10 bg-[#FAF9F6] rounded-xl shadow-md">
          <Droplets className="w-5 h-5 text-[#0A192F]" />
        </div>
        <div>
          <h1 className="text-lg font-extrabold tracking-[0.14em] text-[#FAF9F6]">
            AQUAPURE
          </h1>
          <p className="text-[11px] uppercase tracking-widest text-white/50 font-semibold">
            Admin Atelier
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150',
                isActive
                  ? 'bg-[#FAF9F6] text-[#0A192F] shadow-sm'
                  : 'text-white/70 hover:bg-white/10 hover:text-[#FAF9F6]'
              )}
            >
              <Icon
                className={cn(
                  'w-4.5 h-4.5 flex-shrink-0',
                  isActive ? 'text-[#0A192F]' : 'text-white/60'
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Live Indicator */}
      <div className="px-6 py-3.5 border-t border-white/10">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
          </span>
          <span className="text-xs text-white/60 font-medium">
            Firestore Live Sync
          </span>
        </div>
      </div>

      {/* Logout */}
      <div className="px-4 pb-5">
        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-semibold text-white/70 hover:bg-red-500/15 hover:text-red-300 transition-all duration-150"
        >
          <LogOut className="w-4.5 h-4.5 flex-shrink-0" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
