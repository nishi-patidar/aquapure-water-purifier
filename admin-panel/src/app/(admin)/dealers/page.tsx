'use client';

import { useState } from 'react';
import { Building2, CheckCircle, XCircle, UserCheck } from 'lucide-react';
import { useDealers } from '@/hooks/useDealers';
import StatusBadge from '@/components/StatusBadge';
import Modal from '@/components/Modal';
import { TableSkeleton } from '@/components/LoadingSpinner';
import { formatDate } from '@/lib/utils';
import { Dealer } from '@/types';

export default function DealersPage() {
  const { dealers, loading, error, approveDealer, rejectDealer } = useDealers();
  const [confirmModal, setConfirmModal] = useState<{
    type: 'approve' | 'reject';
    dealer: Dealer;
  } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [actionError, setActionError] = useState('');

  const pendingDealers = dealers.filter((d) => d.status === 'pending');
  const otherDealers = dealers.filter((d) => d.status !== 'pending');

  const getDate = (dealer: Dealer) => {
    if (dealer.createdAt instanceof Date) return dealer.createdAt;
    return new Date((dealer.createdAt as { seconds: number }).seconds * 1000);
  };

  const handleConfirm = async () => {
    if (!confirmModal) return;
    setProcessing(true);
    setActionError('');
    try {
      if (confirmModal.type === 'approve') {
        await approveDealer(confirmModal.dealer.id, confirmModal.dealer.uid);
      } else {
        await rejectDealer(confirmModal.dealer.id);
      }
      setConfirmModal(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Pending Approvals */}
      <div className="bg-white rounded-2xl border border-[#E6E2DA] shadow-card overflow-hidden">
        <div className="flex items-center gap-3.5 px-6 py-5 border-b border-[#E6E2DA]">
          <div className="flex items-center justify-center w-10 h-10 bg-orange-50 rounded-xl">
            <UserCheck className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#0A192F] tracking-tight">Pending Approvals</h3>
            <p className="text-sm text-slate-500">{pendingDealers.length} dealer(s) awaiting review</p>
          </div>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse bg-gray-100 rounded-xl h-52" />
              ))}
            </div>
          ) : pendingDealers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <CheckCircle className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-sm">All caught up — no pending applications</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingDealers.map((dealer) => (
                <DealerCard
                  key={dealer.id}
                  dealer={dealer}
                  onApprove={() => setConfirmModal({ type: 'approve', dealer })}
                  onReject={() => setConfirmModal({ type: 'reject', dealer })}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* All Dealers Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-card overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
          <div className="flex items-center justify-center w-8 h-8 bg-blue-50 rounded-lg">
            <Building2 className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">All Dealers</h3>
            <p className="text-xs text-gray-500">{otherDealers.length} dealer(s)</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Business Name', 'Owner', 'Email', 'GST Number', 'Registered', 'Status', 'Action'].map((col) => (
                  <th
                    key={col}
                    className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-0">
                    <TableSkeleton rows={5} cols={7} />
                  </td>
                </tr>
              ) : otherDealers.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                      <Building2 className="w-10 h-10 mb-2 opacity-30" />
                      <p className="text-sm">No dealers yet</p>
                    </div>
                  </td>
                </tr>
              ) : (
                otherDealers.map((dealer) => (
                  <tr key={dealer.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      {dealer.businessName}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{dealer.ownerName}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{dealer.email}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">
                      {dealer.gstNumber}
                    </td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap text-xs">
                      {formatDate(getDate(dealer))}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={dealer.status} />
                    </td>
                    <td className="px-4 py-3">
                      {dealer.status === 'approved' && (
                        <button
                          onClick={() => setConfirmModal({ type: 'reject', dealer })}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Revoke
                        </button>
                      )}
                      {dealer.status === 'rejected' && (
                        <button
                          onClick={() => setConfirmModal({ type: 'approve', dealer })}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Re-approve
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm Modal */}
      <Modal
        isOpen={!!confirmModal}
        onClose={() => { setConfirmModal(null); setActionError(''); }}
        title={confirmModal?.type === 'approve' ? 'Approve Dealer' : 'Reject Dealer'}
        size="sm"
      >
        {confirmModal && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Are you sure you want to{' '}
              <span className={confirmModal.type === 'approve' ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                {confirmModal.type}
              </span>{' '}
              the dealer application from{' '}
              <span className="font-semibold text-gray-900">{confirmModal.dealer.businessName}</span>?
            </p>
            {confirmModal.type === 'approve' && (
              <p className="text-xs text-gray-500 bg-blue-50 border border-blue-100 rounded-lg p-3">
                Approving will update this user&apos;s role to <strong>dealer</strong> in Firestore.
              </p>
            )}
            {actionError && (
              <p className="text-xs text-red-600 bg-red-50 rounded-lg p-3">{actionError}</p>
            )}
            <div className="flex items-center gap-3 pt-1">
              <button
                onClick={() => { setConfirmModal(null); setActionError(''); }}
                className="flex-1 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={processing}
                className={`flex-1 py-2 text-sm font-semibold text-white rounded-xl transition-colors disabled:opacity-60 ${
                  confirmModal.type === 'approve'
                    ? 'bg-green-500 hover:bg-green-600'
                    : 'bg-red-500 hover:bg-red-600'
                }`}
              >
                {processing
                  ? 'Processing…'
                  : confirmModal.type === 'approve'
                  ? 'Approve'
                  : 'Reject'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function DealerCard({
  dealer,
  onApprove,
  onReject,
}: {
  dealer: Dealer;
  onApprove: () => void;
  onReject: () => void;
}) {
  const date = dealer.createdAt instanceof Date
    ? dealer.createdAt
    : new Date((dealer.createdAt as { seconds: number }).seconds * 1000);

  return (
    <div className="border border-orange-100 bg-orange-50/40 rounded-xl p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center justify-center w-10 h-10 bg-orange-100 rounded-xl">
          <Building2 className="w-5 h-5 text-orange-600" />
        </div>
        <StatusBadge status="pending" />
      </div>
      <h4 className="font-semibold text-gray-900 truncate">{dealer.businessName}</h4>
      <p className="text-sm text-gray-600 mt-0.5">{dealer.ownerName}</p>
      <p className="text-xs text-gray-500 truncate mt-0.5">{dealer.email}</p>
      <div className="mt-2 space-y-1">
        <p className="text-xs text-gray-500">
          <span className="font-medium text-gray-700">GST:</span> {dealer.gstNumber}
        </p>
        <p className="text-xs text-gray-500">
          <span className="font-medium text-gray-700">Phone:</span> {dealer.phone}
        </p>
        <p className="text-xs text-gray-500">
          <span className="font-medium text-gray-700">Applied:</span> {formatDate(date)}
        </p>
      </div>
      <div className="flex gap-2 mt-4">
        <button
          onClick={onApprove}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
        >
          <CheckCircle className="w-3.5 h-3.5" /> Approve
        </button>
        <button
          onClick={onReject}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
        >
          <XCircle className="w-3.5 h-3.5" /> Reject
        </button>
      </div>
    </div>
  );
}
