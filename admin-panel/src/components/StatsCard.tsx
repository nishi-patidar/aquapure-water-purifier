import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: number;
  trendLabel?: string;
  iconColor?: string;
  iconBg?: string;
  prefix?: string;
  suffix?: string;
}

export default function StatsCard({
  title,
  value,
  icon: Icon,
  trend,
  trendLabel = 'vs last week',
  iconColor = 'text-primary',
  iconBg = 'bg-primary/10',
  prefix = '',
  suffix = '',
}: StatsCardProps) {
  const isPositive = trend !== undefined && trend > 0;
  const isNegative = trend !== undefined && trend < 0;
  const isNeutral = trend !== undefined && trend === 0;

  return (
    <div className="bg-white rounded-2xl border border-[#E6E2DA] shadow-card p-6 hover:shadow-card-hover transition-all duration-200">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-500 truncate">{title}</p>
          <p className="mt-2 text-[28px] leading-tight font-bold text-[#0A192F] tracking-tight">
            {prefix}
            {typeof value === 'number' ? value.toLocaleString('en-IN') : value}
            {suffix}
          </p>
          {trend !== undefined && (
            <div className="mt-2.5 flex items-center gap-1.5">
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 text-xs font-semibold',
                  isPositive && 'text-emerald-600',
                  isNegative && 'text-rose-500',
                  isNeutral && 'text-slate-400'
                )}
              >
                {isPositive && <TrendingUp className="w-3.5 h-3.5" />}
                {isNegative && <TrendingDown className="w-3.5 h-3.5" />}
                {isNeutral && <Minus className="w-3.5 h-3.5" />}
                {isPositive ? '+' : ''}
                {trend}%
              </span>
              <span className="text-xs text-slate-400">{trendLabel}</span>
            </div>
          )}
        </div>
        <div
          className={cn(
            'flex items-center justify-center w-12 h-12 rounded-2xl flex-shrink-0 ml-4',
            iconBg
          )}
        >
          <Icon className={cn('w-5 h-5', iconColor)} />
        </div>
      </div>
    </div>
  );
}
