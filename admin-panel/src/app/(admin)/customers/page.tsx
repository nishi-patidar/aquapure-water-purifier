'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { Search, Users, Phone, Mail } from 'lucide-react';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { TableSkeleton } from '@/components/LoadingSpinner';
import { formatDateTime } from '@/lib/utils';

interface CustomerUser {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  referralCode?: string;
  createdAt?: any;
}

const DEMO_USERS: CustomerUser[] = [
  {
    id: 'usr_demo_1',
    name: 'Priya Verma',
    email: 'priya.v@gmail.com',
    phone: '+91 98765 11223',
    role: 'customer',
    referralCode: 'AQUA-PV24',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12),
  },
  {
    id: 'usr_demo_2',
    name: 'Amit Patel',
    email: 'amit.distributors@gmail.com',
    phone: '+91 98222 33445',
    role: 'dealer',
    referralCode: 'DLR-AP90',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 25),
  },
  {
    id: 'usr_demo_3',
    name: 'Ananya Rao',
    email: 'ananya.rao@outlook.com',
    phone: '+91 97400 88210',
    role: 'customer',
    referralCode: 'AQUA-AR18',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
  },
  {
    id: 'usr_demo_4',
    name: 'Rajesh Sharma',
    email: 'rajesh@sharmawaters.com',
    phone: '+91 99102 45678',
    role: 'dealer',
    referralCode: 'DLR-RS42',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 18),
  },
  {
    id: 'usr_demo_5',
    name: 'Vikram Mehta',
    email: 'vikram.mehta@yahoo.in',
    phone: '+91 98111 77654',
    role: 'customer',
    referralCode: 'AQUA-VM09',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
  },
  {
    id: 'usr_demo_6',
    name: 'Sneha Kulkarni',
    email: 'sneha.k@gmail.com',
    phone: '+91 97654 22109',
    role: 'customer',
    referralCode: 'AQUA-SK55',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1),
  },
  {
    id: 'usr_demo_7',
    name: 'Super Admin',
    email: 'admin@aquapure.in',
    phone: '+91 98000 00001',
    role: 'admin',
    referralCode: 'ADMIN-HQ',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
  },
];

type RoleFilter = 'all' | 'customer' | 'dealer' | 'admin';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerUser[]>(DEMO_USERS);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setCustomers(DEMO_USERS);
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          setCustomers(DEMO_USERS);
        } else {
          const users = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          })) as CustomerUser[];
          setCustomers(users);
        }
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching users:', err);
        setCustomers(DEMO_USERS);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const matchesRole =
        roleFilter === 'all' || (c.role || 'customer') === roleFilter;
      if (!matchesRole) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        c.name?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q) ||
        c.role?.toLowerCase().includes(q)
      );
    });
  }, [customers, search, roleFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0A192F] tracking-tight">
            User Management
          </h1>
          <p className="text-[15px] text-slate-500 mt-1">
            Registered customers, wholesale dealers, and administrator accounts
          </p>
        </div>
        <div className="text-sm font-medium text-slate-500">
          {filteredCustomers.length} {filteredCustomers.length === 1 ? 'account' : 'accounts'}
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl border border-[#E6E2DA] shadow-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 rounded-xl bg-[#FAF8F5] p-1 border border-[#E6E2DA] overflow-x-auto">
          {(
            [
              { label: 'All Accounts', value: 'all' },
              { label: 'Customers', value: 'customer' },
              { label: 'Dealers', value: 'dealer' },
              { label: 'Admins', value: 'admin' },
            ] as { label: string; value: RoleFilter }[]
          ).map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setRoleFilter(tab.value)}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                roleFilter === tab.value
                  ? 'bg-[#0A192F] text-[#FAF9F6] shadow-sm'
                  : 'text-slate-600 hover:text-[#0A192F]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, email, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#FAF8F5] border border-[#E6E2DA] rounded-xl text-[15px] text-[#0A192F] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A192F]/15 focus:border-[#0A192F] transition-colors"
          />
        </div>
      </div>

      {/* Users Table */}
      {loading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : filteredCustomers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E6E2DA] shadow-card p-14 text-center text-slate-500">
          <Users className="mx-auto h-12 w-12 text-slate-300 mb-3" />
          <p className="text-base font-semibold text-[#0A192F]">No matching users found</p>
          <p className="text-sm text-slate-400 mt-1">
            Try adjusting your search or role filter.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E6E2DA] shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[15px] text-slate-600">
              <thead className="bg-[#FAF8F5] text-xs uppercase tracking-wider text-slate-500 font-semibold border-b border-[#E6E2DA]">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Referral Code</th>
                  <th className="px-6 py-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E2DA]/60">
                {filteredCustomers.map((user) => (
                  <tr key={user.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <div className="h-10 w-10 rounded-full bg-[#0A192F] text-[#FAF9F6] flex items-center justify-center font-bold text-sm uppercase flex-shrink-0">
                          {(user.name || user.email || 'U').charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-[#0A192F]">
                            {user.name || 'Anonymous User'}
                          </div>
                          <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <Mail className="h-3.5 w-3.5 text-slate-400" />
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                          user.role === 'admin'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200/70'
                            : user.role === 'dealer'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200/70'
                            : 'bg-blue-50 text-blue-700 border border-blue-200/70'
                        }`}
                      >
                        {user.role || 'customer'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {user.phone ? (
                        <span className="flex items-center gap-1.5 text-sm">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {user.phone}
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs font-semibold text-[#0A192F]">
                      {user.referralCode ? (
                        <span className="px-2.5 py-1 rounded-md bg-[#FAF8F5] border border-[#E6E2DA]">
                          {user.referralCode}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {user.createdAt ? formatDateTime(user.createdAt) : 'Recently'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
