'use client';

import { useState, useMemo } from 'react';
import { Search, Wrench, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { useServiceRequests } from '@/hooks/useServiceRequests';
import StatusBadge from '@/components/StatusBadge';
import Modal from '@/components/Modal';
import { TableSkeleton } from '@/components/LoadingSpinner';
import { formatDateTime } from '@/lib/utils';
import { ServiceRequest, ServiceStatus } from '@/types';

const statusTabs: { label: string; value: 'all' | ServiceStatus }[] = [
  { label: 'All Requests', value: 'all' },
  { label: 'Open', value: 'open' },
  { label: 'Assigned', value: 'assigned' },
  { label: 'In Progress', value: 'in-progress' },
  { label: 'Resolved', value: 'resolved' },
];

export default function ServiceDeskPage() {
  const { requests, loading, error, updateStatus } = useServiceRequests();
  const [activeTab, setActiveTab] = useState<'all' | ServiceStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredRequests = useMemo(() => {
    let result = requests;
    if (activeTab !== 'all') {
      result = result.filter((r) => r.status === activeTab);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.id.toLowerCase().includes(q) ||
          r.customerName?.toLowerCase().includes(q) ||
          r.customerPhone?.toLowerCase().includes(q) ||
          r.productCategory?.toLowerCase().includes(q) ||
          r.issue?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [requests, activeTab, search]);

  const handleStatusChange = async (id: string, newStatus: ServiceStatus) => {
    setUpdatingId(id);
    try {
      await updateStatus(id, newStatus);
    } catch {
      alert('Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0A192F] tracking-tight">Service Desk</h1>
          <p className="text-[15px] text-slate-500 mt-1">
            Manage customer maintenance and repair service tickets
          </p>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="bg-white rounded-2xl border border-[#E6E2DA] shadow-card p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 rounded-xl bg-[#FAF8F5] p-1 border border-[#E6E2DA] overflow-x-auto">
            {statusTabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === tab.value
                    ? 'bg-[#0A192F] text-[#FAF9F6] shadow-sm'
                    : 'text-slate-600 hover:text-[#0A192F]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search tickets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#FAF8F5] border border-[#E6E2DA] rounded-xl text-[15px] text-[#0A192F] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A192F]/15 focus:border-[#0A192F]"
            />
          </div>
        </div>

        {/* Requests Table */}
        {loading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : error ? (
          <div className="text-center py-12 text-rose-500">{error}</div>
        ) : filteredRequests.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <Wrench className="mx-auto h-12 w-12 text-slate-300 mb-3" />
            <p className="text-base font-semibold text-[#0A192F]">No service tickets found</p>
            <p className="text-sm text-slate-400 mt-1">Tickets will show up here in real-time when booked.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[15px] text-slate-600">
              <thead className="bg-[#FAF8F5] text-xs uppercase tracking-wider text-slate-500 font-semibold border-b border-[#E6E2DA]">
                <tr>
                  <th className="px-5 py-4">Ticket ID</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Issue</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E2DA]/60">
                {filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-[#0077B6]">
                      #{req.id.slice(0, 8)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-[#0A192F]">{req.customerName || 'Customer'}</div>
                      <div className="text-xs text-slate-400">{req.customerPhone}</div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-semibold text-[#0A192F]">{req.productCategory}</span>
                      {req.productModel && (
                        <div className="text-xs text-slate-400">{req.productModel}</div>
                      )}
                    </td>
                    <td className="px-5 py-4 max-w-xs truncate text-slate-600">
                      {req.issue}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {formatDateTime(req.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <select
                        value={req.status}
                        disabled={updatingId === req.id}
                        onChange={(e) => handleStatusChange(req.id, e.target.value as ServiceStatus)}
                        className="text-xs border border-slate-200 rounded px-2 py-1 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="open">Open</option>
                        <option value="assigned">Assigned</option>
                        <option value="in-progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                      <button
                        onClick={() => setSelectedRequest(req)}
                        className="px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ticket Detail Modal */}
      {selectedRequest && (
        <Modal
          isOpen={!!selectedRequest}
          onClose={() => setSelectedRequest(null)}
          title={`Service Ticket #${selectedRequest.id.slice(0, 8)}`}
        >
          <div className="space-y-4 text-sm text-slate-700">
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg">
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase">Customer</p>
                <p className="font-medium text-slate-900">{selectedRequest.customerName}</p>
                <p className="text-xs text-slate-500">{selectedRequest.customerPhone}</p>
                <p className="text-xs text-slate-500">{selectedRequest.customerEmail}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase">Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedRequest.status} />
                </div>
                <p className="text-xs text-slate-400 mt-2">Created: {formatDateTime(selectedRequest.createdAt)}</p>
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Product Category</p>
              <p className="font-medium text-slate-900 mt-0.5">{selectedRequest.productCategory}</p>
            </div>

            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Issue Description</p>
              <div className="p-3 bg-slate-50 rounded-lg mt-1 border border-slate-100 whitespace-pre-wrap">
                {selectedRequest.issue}
              </div>
            </div>

            {selectedRequest.notes && (
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase">Admin Notes</p>
                <p className="text-slate-600 mt-0.5">{selectedRequest.notes}</p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
