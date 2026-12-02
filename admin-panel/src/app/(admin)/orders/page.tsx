'use client';

import { useState, useMemo } from 'react';
import { Search, Eye, ChevronDown, Package } from 'lucide-react';
import { useOrders } from '@/hooks/useOrders';
import StatusBadge from '@/components/StatusBadge';
import Modal from '@/components/Modal';
import { TableSkeleton } from '@/components/LoadingSpinner';
import { formatCurrency, formatDateTime, truncate } from '@/lib/utils';
import { Order, OrderStatus } from '@/types';

const statusTabs: { label: string; value: 'all' | OrderStatus }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Processing', value: 'processing' },
  { label: 'Shipped', value: 'shipped' },
  { label: 'Delivered', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
];

const statusOptions: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function OrdersPage() {
  const { orders, loading, error, updateOrderStatus } = useOrders();
  const [activeTab, setActiveTab] = useState<'all' | OrderStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    let result = orders;
    if (activeTab !== 'all') {
      result = result.filter((o) => o.status === activeTab);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (o) =>
          o.orderId?.toLowerCase().includes(q) ||
          o.id.toLowerCase().includes(q) ||
          o.customerName?.toLowerCase().includes(q) ||
          o.customerEmail?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [orders, activeTab, search]);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
    } catch {}
    setUpdatingId(null);
  };

  const getOrderDate = (order: Order) => {
    if (order.createdAt instanceof Date) return order.createdAt;
    return new Date((order.createdAt as { seconds: number }).seconds * 1000);
  };

  return (
    <div className="space-y-5">
      {/* Filters row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Status tabs */}
        <div className="flex items-center gap-1 bg-white border border-[#E6E2DA] rounded-2xl p-1.5 overflow-x-auto shadow-card">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`px-3.5 py-1.5 text-sm font-semibold rounded-xl whitespace-nowrap transition-all ${
                activeTab === tab.value
                  ? 'bg-[#0A192F] text-[#FAF9F6] shadow-sm'
                  : 'text-slate-500 hover:text-[#0A192F] hover:bg-[#FAF8F5]'
              }`}
            >
              {tab.label}
              <span className="ml-1.5 text-xs opacity-70">
                {tab.value === 'all'
                  ? orders.length
                  : orders.filter((o) => o.status === tab.value).length}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search orders or customers..."
            className="w-full pl-10 pr-4 py-2.5 text-[15px] border border-[#E6E2DA] rounded-xl bg-white text-[#0A192F] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A192F]/15 focus:border-[#0A192F] shadow-card"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#E6E2DA] shadow-card overflow-hidden">
        {error && (
          <div className="p-4 bg-red-50 text-red-700 text-sm border-b border-red-100">
            {error}
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-[15px]">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-[#E6E2DA]">
                {['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Date', 'Update Status', 'View'].map((col) => (
                  <th
                    key={col}
                    className="px-5 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2DA]/60">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-0">
                    <TableSkeleton rows={8} cols={8} />
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                      <Package className="w-10 h-10 mb-2 opacity-30" />
                      <p className="text-[15px] font-medium">No orders found</p>
                      <p className="text-xs mt-1">Try adjusting your filters</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-600 whitespace-nowrap">
                      #{order.orderId || order.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#0A192F]">{order.customerName}</p>
                      <p className="text-xs text-slate-400">{order.customerEmail}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-700">{order.items?.length ?? 0}</td>
                    <td className="px-5 py-4 font-bold text-[#0A192F] whitespace-nowrap">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-4 text-slate-500 whitespace-nowrap text-xs">
                      {formatDateTime(getOrderDate(order))}
                    </td>
                    <td className="px-5 py-4">
                      <div className="relative">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value as OrderStatus)
                          }
                          disabled={updatingId === order.id}
                          className="appearance-none pl-3 pr-7 py-1.5 text-xs font-semibold border border-[#E6E2DA] rounded-lg bg-[#FAF8F5] text-[#0A192F] focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 focus:border-[#0A192F] disabled:opacity-50 cursor-pointer"
                        >
                          {statusOptions.map((s) => (
                            <option key={s} value={s} className="capitalize">
                              {s.charAt(0).toUpperCase() + s.slice(1)}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0A192F] bg-[#FAF8F5] border border-[#E6E2DA] hover:bg-[#0A192F] hover:text-[#FAF9F6] rounded-lg transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer count */}
        {!loading && filteredOrders.length > 0 && (
          <div className="px-6 py-3 border-t border-gray-100 text-xs text-gray-500">
            Showing {filteredOrders.length} of {orders.length} orders
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`Order #${selectedOrder?.orderId || selectedOrder?.id.slice(0, 8).toUpperCase()}`}
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-5">
            {/* Status + Date */}
            <div className="flex items-center justify-between">
              <StatusBadge status={selectedOrder.status} />
              <span className="text-xs text-gray-500">
                {formatDateTime(getOrderDate(selectedOrder))}
              </span>
            </div>

            {/* Customer Info */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Customer</p>
                <p className="font-semibold text-gray-900">{selectedOrder.customerName}</p>
                <p className="text-sm text-gray-600">{selectedOrder.customerEmail}</p>
                <p className="text-sm text-gray-600">{selectedOrder.customerPhone}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold mb-1">
                  Shipping Address
                </p>
                {selectedOrder.shippingAddress ? (
                  <>
                    <p className="text-sm text-gray-700">{selectedOrder.shippingAddress.street}</p>
                    <p className="text-sm text-gray-700">
                      {selectedOrder.shippingAddress.city},{' '}
                      {selectedOrder.shippingAddress.state} -{' '}
                      {selectedOrder.shippingAddress.pincode}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-gray-400">No address</p>
                )}
              </div>
            </div>

            {/* Items */}
            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold mb-2">Order Items</p>
              <div className="border border-gray-100 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">
                        Product
                      </th>
                      <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-500">
                        Qty
                      </th>
                      <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-500">
                        Price
                      </th>
                      <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-500">
                        Subtotal
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {selectedOrder.items?.map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2.5 text-gray-800">{item.productName}</td>
                        <td className="px-4 py-2.5 text-right text-gray-600">{item.quantity}</td>
                        <td className="px-4 py-2.5 text-right text-gray-600">
                          {formatCurrency(item.price)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-gray-900">
                          {formatCurrency(item.price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50 border-t border-gray-100">
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-3 text-right font-bold text-gray-700"
                      >
                        Total
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-primary text-base">
                        {formatCurrency(selectedOrder.totalAmount)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Payment */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Payment</p>
                <p className="text-sm text-gray-800 capitalize">
                  {selectedOrder.paymentMethod || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold mb-1">
                  Payment Status
                </p>
                <span
                  className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    selectedOrder.paymentStatus === 'paid'
                      ? 'bg-green-50 text-green-700 border-green-200'
                      : selectedOrder.paymentStatus === 'failed'
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                  }`}
                >
                  {selectedOrder.paymentStatus || 'pending'}
                </span>
              </div>
            </div>

            {selectedOrder.notes && (
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Notes</p>
                <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">
                  {selectedOrder.notes}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
