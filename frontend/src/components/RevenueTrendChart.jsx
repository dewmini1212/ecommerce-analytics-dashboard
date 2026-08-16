import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { TrendingUp, Calendar } from 'lucide-react';

export default function RevenueTrendChart({
  trendData = [],
  granularity,
  onGranularityChange,
  isLoading
}) {
  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val || 0);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="glass-panel p-3.5 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1.5 min-w-40">
          <p className="font-semibold text-slate-200 border-b border-slate-700 pb-1 flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-indigo-400" />
            <span>{label}</span>
          </p>
          <div className="flex justify-between items-center text-emerald-400 font-medium pt-1">
            <span>Revenue:</span>
            <span className="font-bold">{formatCurrency(data.revenue)}</span>
          </div>
          <div className="flex justify-between items-center text-slate-300">
            <span>Orders:</span>
            <span>{data.orders} orders</span>
          </div>
          <div className="flex justify-between items-center text-slate-400 text-[11px]">
            <span>Active Customers:</span>
            <span>{data.active_customers}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card p-6 rounded-2xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-indigo-400" />
            <h2 className="text-base font-bold text-slate-100">Revenue Performance Over Time</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Time-series trend analysis showing gross revenue trajectory and order volume.
          </p>
        </div>

        {/* Granularity Selector */}
        <div className="flex items-center space-x-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
          {['monthly', 'weekly', 'daily'].map((g) => (
            <button
              key={g}
              onClick={() => onGranularityChange(g)}
              className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all cursor-pointer ${
                granularity === g
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="h-72 w-full pt-2">
        {isLoading ? (
          <div className="h-full w-full flex items-center justify-center animate-pulse bg-slate-900/40 rounded-xl">
            <span className="text-xs text-slate-500">Loading Revenue Trends...</span>
          </div>
        ) : trendData.length === 0 ? (
          <div className="h-full w-full flex items-center justify-center bg-slate-900/40 rounded-xl">
            <span className="text-xs text-slate-400">No revenue data available for the selected filters.</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
              <XAxis
                dataKey="period"
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#818CF8"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#revenueGradient)"
                activeDot={{ r: 6, fill: '#6366F1', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
