import React, { useState } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Users, Award, ShieldAlert, Zap, Clock, ShoppingBag } from 'lucide-react';

export default function CustomerSegmentationChart({ rfmData = {}, onSegmentSelect, selectedSegment, isLoading }) {
  const { segments_summary = [], customers = [] } = rfmData;

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val || 0);

  const CustomScatterTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="glass-panel p-3.5 rounded-xl shadow-2xl border border-slate-700 text-xs space-y-1 min-w-44">
          <div className="flex items-center justify-between border-b border-slate-700 pb-1">
            <span className="font-bold text-slate-100">{data.CustomerID}</span>
            <span
              className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
              style={{ backgroundColor: data.SegmentColor || '#6366F1' }}
            >
              {data.Segment}
            </span>
          </div>
          <div className="pt-1 space-y-1">
            <div className="flex justify-between text-emerald-400 font-semibold">
              <span>Monetary Spend:</span>
              <span>{formatCurrency(data.Monetary)}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Frequency:</span>
              <span>{data.Frequency} orders</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Recency:</span>
              <span>{data.Recency} days ago</span>
            </div>
            <div className="flex justify-between text-slate-500 text-[10px] pt-0.5">
              <span>RFM Score:</span>
              <span>{data.R_Score}-{data.F_Score}-{data.M_Score}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // Color map for segments
  const colorMap = {
    'Champions': '#10B981',
    'Loyal Customers': '#3B82F6',
    'Potential Loyalists': '#8B5CF6',
    'New Customers': '#06B6D4',
    'Needs Attention': '#F59E0B',
    'At Risk': '#F97316',
    'Cant Lose Them': '#EF4444',
    'Hibernating / Lost': '#6B7280'
  };

  const scatterPoints = customers.map((c) => ({
    ...c,
    SegmentColor: colorMap[c.Segment] || '#64748B'
  }));

  // Filter scatter points if a segment is selected
  const filteredScatterPoints = selectedSegment && selectedSegment !== 'All'
    ? scatterPoints.filter(p => p.Segment === selectedSegment)
    : scatterPoints;

  return (
    <div className="glass-card p-6 rounded-2xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <Users className="h-5 w-5 text-indigo-400" />
            <h2 className="text-base font-bold text-slate-100">RFM Customer Segmentation</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Behavioral analysis based on Recency (last order), Frequency (order count), and Monetary value (total spend).
          </p>
        </div>

        <div className="text-xs text-slate-400 bg-slate-900/60 px-3 py-1.5 rounded-xl border border-slate-800 self-start sm:self-auto">
          Total Analyzed: <span className="font-bold text-indigo-300">{customers.length} Customers</span>
        </div>
      </div>

      {/* Segment Summary Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-pulse">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 bg-slate-900/50 rounded-xl"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {segments_summary.map((seg) => {
            const isSelected = selectedSegment === seg.Segment;
            const segColor = seg.color || colorMap[seg.Segment] || '#6366F1';
            return (
              <div
                key={seg.Segment}
                onClick={() => onSegmentSelect(isSelected ? 'All' : seg.Segment)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                  isSelected
                    ? 'bg-slate-900 border-indigo-500 shadow-md ring-1 ring-indigo-500'
                    : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
                }`}
              >
                <div
                  className="absolute top-0 left-0 bottom-0 w-1.5"
                  style={{ backgroundColor: segColor }}
                ></div>

                <div className="pl-2 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200 truncate">{seg.Segment}</span>
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: segColor }}
                    >
                      {seg.customer_share}%
                    </span>
                  </div>

                  <div className="text-lg font-extrabold text-white">
                    {seg.customer_count} <span className="text-[11px] font-normal text-slate-400">custs</span>
                  </div>

                  <div className="text-[11px] text-emerald-400 font-medium truncate">
                    {formatCurrency(seg.total_revenue)} revenue
                  </div>

                  <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800/60">
                    <span>Avg Freq: <b>{seg.avg_frequency}x</b></span>
                    <span>Recency: <b>{seg.avg_recency}d</b></span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* RFM Scatter Plot Matrix: Recency vs Monetary */}
      <div className="space-y-2 pt-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-indigo-400" />
            <span>Customer RFM Matrix (Recency vs Monetary Spend)</span>
          </h3>
          <span className="text-[11px] text-slate-400">
            {selectedSegment && selectedSegment !== 'All' ? `Filtered by ${selectedSegment}` : 'Showing all segments'}
          </span>
        </div>

        <div className="h-72 w-full pt-2 bg-slate-950/40 rounded-xl p-2 border border-slate-900">
          {isLoading ? (
            <div className="h-full w-full flex items-center justify-center animate-pulse">
              <span className="text-xs text-slate-500">Building RFM Scatter Matrix...</span>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis
                  type="number"
                  dataKey="Recency"
                  name="Recency (Days)"
                  unit=" days"
                  stroke="#64748B"
                  fontSize={11}
                  label={{ value: 'Recency (Days Ago - Lower is Better)', position: 'bottom', offset: 0, fill: '#64748B', fontSize: 10 }}
                />
                <YAxis
                  type="number"
                  dataKey="Monetary"
                  name="Monetary Spend"
                  unit="$"
                  stroke="#64748B"
                  fontSize={11}
                  tickFormatter={(val) => `$${val}`}
                  label={{ value: 'Total Spend ($)', angle: -90, position: 'insideLeft', fill: '#64748B', fontSize: 10 }}
                />
                <ZAxis type="number" dataKey="Frequency" range={[40, 400]} name="Order Count" />
                <Tooltip content={<CustomScatterTooltip />} />
                <Scatter name="Customers" data={filteredScatterPoints}>
                  {filteredScatterPoints.map((entry, index) => (
                    <Cell key={`cell-scatter-${index}`} fill={entry.SegmentColor} fillOpacity={0.8} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
