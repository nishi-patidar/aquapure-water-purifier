'use client';

import { useState, useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import { ProductSalesPoint } from '@/types';

const SLICE_COLORS = [
  '#0A192F',
  '#0077B6',
  '#00B4D8',
  '#48CAE4',
  '#90E0EF',
  '#CBD5E1',
];

type GroupMode = 'variety' | 'brand';

interface SalesPieChartProps {
  categoryData: ProductSalesPoint[];
  brandData: ProductSalesPoint[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: ProductSalesPoint & { percent: number; fill: string };
  }>;
}

function CustomPieTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-xl p-3 text-xs min-w-[175px]">
      <div className="flex items-center gap-2 mb-1.5">
        <span
          className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
          style={{ backgroundColor: item.fill }}
        />
        <p className="font-semibold text-gray-900">{item.name}</p>
      </div>
      <div className="space-y-1 text-gray-600">
        <div className="flex justify-between gap-4">
          <span>Revenue:</span>
          <span className="font-semibold text-gray-900">
            ₹{item.revenue.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span>Units Sold:</span>
          <span className="font-semibold text-gray-900">{item.units} pcs</span>
        </div>
        <div className="flex justify-between gap-4 pt-1 border-t border-gray-100 mt-1">
          <span>Share:</span>
          <span className="font-bold text-[#0077B6]">
            {item.percent.toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );
}

export default function SalesPieChart({
  categoryData,
  brandData,
}: SalesPieChartProps) {
  const [groupBy, setGroupBy] = useState<GroupMode>('variety');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const activeDataset = groupBy === 'variety' ? categoryData : brandData;

  const totalRevenue = useMemo(
    () => activeDataset.reduce((sum, item) => sum + item.revenue, 0),
    [activeDataset]
  );

  const chartData = useMemo(
    () =>
      activeDataset.map((item, idx) => ({
        ...item,
        value: item.revenue,
        percent: totalRevenue > 0 ? (item.revenue / totalRevenue) * 100 : 0,
        fill: SLICE_COLORS[idx % SLICE_COLORS.length],
      })),
    [activeDataset, totalRevenue]
  );

  const centerHeadline =
    totalRevenue >= 100000
      ? `₹${(totalRevenue / 100000).toFixed(1)}L`
      : `₹${(totalRevenue / 1000).toFixed(1)}k`;

  return (
    <div className="bg-white rounded-2xl border border-[#E6E2DA] shadow-card p-6 flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-[#0A192F] tracking-tight">
              Sales Breakdown
            </h3>
            <PieChartIcon className="w-4 h-4 text-[#0077B6]" />
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            By {groupBy === 'variety' ? 'product variety' : 'brand'}
          </p>
        </div>

        {/* Variety / Brand Toggle */}
        <div className="inline-flex rounded-lg bg-gray-100 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setGroupBy('variety')}
            className={`px-2.5 py-1 rounded-md transition-all ${
              groupBy === 'variety'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            Variety
          </button>
          <button
            type="button"
            onClick={() => setGroupBy('brand')}
            className={`px-2.5 py-1 rounded-md transition-all ${
              groupBy === 'brand'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            Brands
          </button>
        </div>
      </div>

      {/* Donut Chart + Center KPI */}
      <div className="relative h-[200px] w-full flex items-center justify-center">
        {/* Center Donut Label (z-0 so tooltip always floats cleanly above) */}
        <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-gray-400">
            Total Sales
          </span>
          <span className="text-lg font-bold text-gray-900 leading-tight mt-0.5">
            {centerHeadline}
          </span>
        </div>

        {/* Recharts Layer (z-10) + Tooltip (z-50) */}
        <div className="relative z-10 w-full h-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={82}
                paddingAngle={3}
                strokeWidth={0}
                onMouseEnter={(_, index) => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                {chartData.map((entry, idx) => (
                  <Cell
                    key={entry.name}
                    fill={entry.fill}
                    opacity={
                      activeIndex === null || activeIndex === idx ? 1 : 0.45
                    }
                    style={{
                      transition: 'opacity 180ms ease',
                      cursor: 'pointer',
                    }}
                  />
                ))}
              </Pie>
              <Tooltip
                content={<CustomPieTooltip />}
                wrapperStyle={{ zIndex: 50, outline: 'none', pointerEvents: 'none' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Interactive Ranked Legend */}
      <div className="mt-4 space-y-2">
        {chartData.map((item, idx) => (
          <div
            key={item.name}
            onMouseEnter={() => setActiveIndex(idx)}
            onMouseLeave={() => setActiveIndex(null)}
            className={`flex items-center justify-between gap-2 px-2 py-1 rounded-lg text-xs transition-colors cursor-pointer ${
              activeIndex === idx ? 'bg-gray-50' : ''
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: item.fill }}
              />
              <span className="text-gray-700 font-medium truncate">
                {item.name}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-gray-400 font-medium">
                {item.percent.toFixed(0)}%
              </span>
              <span className="font-semibold text-gray-900 min-w-[58px] text-right">
                ₹{item.revenue.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
