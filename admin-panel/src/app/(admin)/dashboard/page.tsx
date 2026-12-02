'use client';

import { useState, useEffect } from 'react';
import {
  ShoppingCart,
  TrendingUp,
  Users,
  UserCheck,
  Wrench,
  Clock,
  CheckCircle,
  ArrowRight,
} from 'lucide-react';
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  where,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useOrders } from '@/hooks/useOrders';
import { useDealers } from '@/hooks/useDealers';
import { useStats, RevenueRangeDays } from '@/hooks/useStats';
import StatsCard from '@/components/StatsCard';
import RevenueChart from '@/components/RevenueChart';
import SalesPieChart from '@/components/SalesPieChart';
import StatusBadge from '@/components/StatusBadge';
import { TableSkeleton } from '@/components/LoadingSpinner';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Order, ServiceRequest } from '@/types';
import Link from 'next/link';

export default function DashboardPage() {
  const { orders, loading: ordersLoading } = useOrders();
  const { dealers, loading: dealersLoading, approveDealer, rejectDealer } = useDealers();
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [customersCount, setCustomersCount] = useState(0);
  const [revenueDays, setRevenueDays] = useState<RevenueRangeDays>(7);

  useEffect(() => {
    const srUnsub = onSnapshot(
      query(collection(db, 'serviceRequests'), orderBy('createdAt', 'desc')),
      (snap) => {
        setServiceRequests(
          snap.docs.map((d) => ({ id: d.id, ...d.data() })) as ServiceRequest[]
        );
      }
    );

    const usersUnsub = onSnapshot(
      query(collection(db, 'users'), where('role', '==', 'customer')),
      (snap) => setCustomersCount(snap.size)
    );

    return () => {
      srUnsub();
      usersUnsub();
    };
  }, []);

  const { stats, revenueData, categorySalesData, brandSalesData } = useStats({
    orders,
    dealers,
    serviceRequests,
    customersCount,
    revenueDays,
  });

  const recentOrders = orders.slice(0, 10);
  const pendingDealersList = dealers.filter((d) => d.status === 'pending').slice(0, 5);

  const handleApprove = async (dealerId: string, uid: string) => {
    try {
      await approveDealer(dealerId, uid);
    } catch {}
  };

  const handleReject = async (dealerId: string) => {
    try {
      await rejectDealer(dealerId);
    } catch {}
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatsCard
          title="Total Orders"
          value={stats.totalOrders}
          icon={ShoppingCart}
          trend={stats.ordersChange}
          iconColor="text-primary"
          iconBg="bg-primary/10"
        />
        <StatsCard
          title="Total Revenue"
          value={formatCurrency(stats.totalRevenue)}
          icon={TrendingUp}
          trend={stats.revenueChange}
          iconColor="text-green-600"
          iconBg="bg-green-50"
        />
        <StatsCard
          title="Pending Orders"
          value={stats.pendingOrders}
          icon={Clock}
          iconColor="text-yellow-600"
          iconBg="bg-yellow-50"
          trendLabel="need processing"
        />
        <StatsCard
          title="Total Customers"
          value={stats.totalCustomers}
          icon={Users}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <StatsCard
          title="Pending Dealers"
          value={stats.pendingDealers}
          icon={UserCheck}
          iconColor="text-orange-600"
          iconBg="bg-orange-50"
          trendLabel="awaiting approval"
        />
        <StatsCard
          title="Open Service Requests"
          value={stats.openServiceRequests}
          icon={Wrench}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
          trendLabel="active requests"
        />
      </div>

      {/* Charts Row: Revenue Overview + Product Sales Mix Pie Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3">
          <RevenueChart
            data={revenueData}
            days={revenueDays}
            onDaysChange={setRevenueDays}
          />
        </div>
        <div className="xl:col-span-2">
          <SalesPieChart
            categoryData={categorySalesData}
            brandData={brandSalesData}
          />
        </div>
      </div>

      {/* Bottom row: Recent Orders + Pending Dealers */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Recent Orders */}
        <div className="xl:col-span-3 bg-white rounded-2xl border border-[#E6E2DA] shadow-card overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6E2DA]">
            <h3 className="text-lg font-bold text-[#0A192F] tracking-tight">Recent Orders</h3>
            <Link
              href="/orders"
              className="text-sm text-[#0A192F] font-semibold hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {ordersLoading ? (
            <TableSkeleton rows={6} cols={5} />
          ) : recentOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <ShoppingCart className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-[15px]">No orders yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[15px]">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-[#E6E2DA]">
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Order ID
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Total
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2DA]/60">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-600">
                        #{order.orderId || order.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="px-6 py-4 font-semibold text-[#0A192F]">
                        {order.customerName}
                      </td>
                      <td className="px-6 py-4 text-[#0A192F] font-bold">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {formatDate(
                          order.createdAt instanceof Date
                            ? order.createdAt
                            : new Date(
                                (order.createdAt as { seconds: number }).seconds * 1000
                              )
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pending Dealers */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-[#E6E2DA] shadow-card overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6E2DA]">
            <h3 className="text-lg font-bold text-[#0A192F] tracking-tight">Dealer Approvals</h3>
            <Link
              href="/dealers"
              className="text-sm text-[#0A192F] font-semibold hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {dealersLoading ? (
            <div className="p-5 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse bg-[#FAF8F5] rounded-xl h-20" />
              ))}
            </div>
          ) : pendingDealersList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <CheckCircle className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-[15px]">No pending approvals</p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {pendingDealersList.map((dealer) => (
                <div
                  key={dealer.id}
                  className="p-4 rounded-xl border border-[#E6E2DA] bg-[#FAF8F5]"
                >
                  <p className="font-bold text-[#0A192F] text-[15px] truncate">
                    {dealer.businessName}
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{dealer.email}</p>
                  <p className="text-xs text-slate-400 mt-0.5 font-mono">
                    GST: {dealer.gstNumber}
                  </p>
                  <div className="flex items-center gap-2.5 mt-3.5">
                    <button
                      onClick={() => handleApprove(dealer.id, dealer.uid)}
                      className="flex-1 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(dealer.id)}
                      className="flex-1 py-2 text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
