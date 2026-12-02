import { cn } from '@/lib/utils';
import { OrderStatus, DealerStatus, ServiceStatus } from '@/types';

type Status = OrderStatus | DealerStatus | ServiceStatus;

const statusConfig: Record<
  Status,
  { label: string; className: string }
> = {
  // Order
  pending: { label: 'Pending', className: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  processing: { label: 'Processing', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  shipped: { label: 'Shipped', className: 'bg-purple-50 text-purple-700 border-purple-200' },
  delivered: { label: 'Delivered', className: 'bg-green-50 text-green-700 border-green-200' },
  cancelled: { label: 'Cancelled', className: 'bg-red-50 text-red-700 border-red-200' },
  // Dealer
  approved: { label: 'Approved', className: 'bg-green-50 text-green-700 border-green-200' },
  rejected: { label: 'Rejected', className: 'bg-red-50 text-red-700 border-red-200' },
  // Service
  open: { label: 'Open', className: 'bg-orange-50 text-orange-700 border-orange-200' },
  assigned: { label: 'Assigned', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  'in-progress': { label: 'In Progress', className: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  resolved: { label: 'Resolved', className: 'bg-green-50 text-green-700 border-green-200' },
};

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] ?? {
    label: status,
    className: 'bg-gray-50 text-gray-600 border-gray-200',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}
