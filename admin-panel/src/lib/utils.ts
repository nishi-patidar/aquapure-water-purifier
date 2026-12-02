import { clsx, type ClassValue } from 'clsx';
import { format, formatDistanceToNow } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

type DateInput = Date | string | number | { toDate: () => Date };

function toDateValue(date: DateInput): Date {
  if (date instanceof Date) return date;
  if (typeof date === 'string' || typeof date === 'number') return new Date(date);
  if (date && typeof date.toDate === 'function') return date.toDate();
  return new Date();
}

export function formatDate(date: DateInput): string {
  return format(toDateValue(date), 'dd MMM yyyy');
}

export function formatDateTime(date: DateInput): string {
  return format(toDateValue(date), 'dd MMM yyyy, hh:mm a');
}

export function timeAgo(date: DateInput): string {
  return formatDistanceToNow(toDateValue(date), { addSuffix: true });
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function generateOrderId(): string {
  const prefix = 'AQP';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export function getInitials(name: string): string {
  if (!name) return 'AD';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}
