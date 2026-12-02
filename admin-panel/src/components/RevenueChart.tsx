'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Calendar } from 'lucide-react';
import { RevenueDataPoint } from '@/types';
import { RevenueRangeDays } from '@/hooks/useStats';

const DAY_RANGES: { label: string; value: RevenueRangeDays }[] = [
  { label: '7 Days', value: 7 },
  { label: '15 Days', value: 15 },
  { label: '30 Days', value: 30 },
  { label: '90 Days', value: 90 },
];

interface RevenueChartProps {
  data: RevenueDataPoint[];
  days: RevenueRangeDays;
  onDaysChange: (days: RevenueRangeDays) => void;
}

interface TooltipPayload {
  value: number;
  name: string;
  color: string;
  payload?: RevenueDataPoint;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  const headerLabel = point?.fullDate ? `${label} · ${point.fullDate}` : label;

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
      <p className="font-semibold text-gray-700 mb-1.5">{headerLabel}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span
            className="inline-block w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: p.color }}
          />
          <span className="text-gray-500 capitalize">{p.name}:</span>
          <span className="font-medium text-gray-900">
            {p.name === 'revenue'
              ? `₹${p.value.toLocaleString('en-IN')}`
              : p.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function RevenueChart({
  data,
  days,
  onDaysChange,
}: RevenueChartProps) {
  const totalRevenue = data.reduce((sum, d) => sum + d.revenue, 0);
  const totalOrders = data.reduce((sum, d) => sum + d.orders, 0);

  return (
    <div className="bg-white rounded-2xl border border-[#E6E2DA] shadow-card p-6 flex flex-col justify-between h-full">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold text-[#0A192F] tracking-tight">Revenue Overview</h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Last {days} days performance
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          {/* Day Range Filter */}
          <div className="inline-flex items-center gap-1 rounded-lg bg-gray-100 p-1">
            <Calendar className="w-3.5 h-3.5 text-gray-400 ml-1.5 mr-0.5 hidden sm:block" />
            {DAY_RANGES.map((range) => (
              <button
                key={range.value}
                type="button"
                onClick={() => onDaysChange(range.value)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  days === range.value
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-5 text-right">
            <div>
              <p className="text-xs text-gray-500 font-medium">{days}-Day Revenue</p>
              <p className="text-lg font-bold text-gray-900">
                ₹{totalRevenue.toLocaleString('en-IN')}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">{days}-Day Orders</p>
              <p className="text-lg font-bold text-gray-900">{totalOrders}</p>
            </div>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0077B6" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#0077B6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00B4D8" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#00B4D8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: '#9CA3AF' }}
            tickLine={false}
            axisLine={false}
            minTickGap={days <= 7 ? 10 : days <= 15 ? 24 : 36}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#9CA3AF' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) =>
              v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`
            }
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#0077B6"
            strokeWidth={2.5}
            fill="url(#colorRevenue)"
            dot={days <= 15 ? { fill: '#0077B6', strokeWidth: 2, r: 3.5 } : false}
            activeDot={{ r: 5.5, stroke: '#0077B6', strokeWidth: 2 }}
          />
          <Area
            type="monotone"
            dataKey="orders"
            stroke="#00B4D8"
            strokeWidth={2}
            fill="url(#colorOrders)"
            dot={days <= 15 ? { fill: '#00B4D8', strokeWidth: 2, r: 2.5 } : false}
            activeDot={{ r: 4.5, stroke: '#00B4D8', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="flex items-center gap-6 mt-4 justify-center">
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-0.5 bg-[#0077B6] rounded-full" />
          <span className="text-xs text-gray-500">Revenue (₹)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-0.5 bg-[#00B4D8] rounded-full" />
          <span className="text-xs text-gray-500">Orders</span>
        </div>
      </div>
    </div>
  );
}
