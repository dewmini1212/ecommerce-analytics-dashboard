import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, User, ShieldCheck } from 'lucide-react';

export default function CustomerTable({
  customers = [],
  total,
  page,
  pageSize,
  onPageChange,
  search,
  onSearchChange,
  segment,
  onSegmentChange,
  isLoading
}) {
  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(val || 0);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const segmentColors = {
    'Champions': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    'Loyal Customers': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    'Potential Loyalists': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    'New Customers': 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    'Needs Attention': 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    'At Risk': 'bg-orange-500/20 text-orange-300 border-orange-500/30',
    'Cant Lose Them': 'bg-red-500/20 text-red-300 border-red-500/30',
    'Hibernating / Lost': 'bg-slate-500/20 text-slate-400 border-slate-500/30'
  };

  return (
    <div className="glass-card p-6 rounded-2xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <User className="h-5 w-5 text-indigo-400" />
            <h2 className="text-base font-bold text-slate-100">Customer Intelligence Directory</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Individual customer RFM metrics, calculated quantile scores, and assigned segments.
          </p>
        </div>

        {/* Search & Filter bar */}
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search Customer ID..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="bg-slate-900/80 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 w-48 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-900/90 text-slate-300 font-semibold border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Customer ID</th>
              <th className="py-3 px-4">Segment</th>
              <th className="py-3 px-4">Recency (Days)</th>
              <th className="py-3 px-4">Frequency</th>
              <th className="py-3 px-4">Monetary Spend</th>
              <th className="py-3 px-4">RFM Quantiles (R-F-M)</th>
              <th className="py-3 px-4">Last Order Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-300">
            {isLoading ? (
              [1, 2, 3, 4, 5].map((i) => (
                <tr key={i} className="animate-pulse">
                  <td colSpan={7} className="py-3.5 px-4">
                    <div className="h-4 bg-slate-900 rounded w-full"></div>
                  </td>
                </tr>
              ))
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500">
                  No customer profiles match your search criteria.
                </td>
              </tr>
            ) : (
              customers.map((c) => {
                const badgeStyle = segmentColors[c.Segment] || 'bg-slate-800 text-slate-300 border-slate-700';
                return (
                  <tr key={c.CustomerID} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-indigo-300">{c.CustomerID}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${badgeStyle}`}>
                        {c.Segment}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-200">{c.Recency} days</td>
                    <td className="py-3 px-4 font-medium text-slate-200">{c.Frequency} orders</td>
                    <td className="py-3 px-4 font-bold text-emerald-400">{formatCurrency(c.Monetary)}</td>
                    <td className="py-3 px-4 font-mono">
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 text-[11px]">
                        {c.R_Score}-{c.F_Score}-{c.M_Score}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400 text-[11px]">{c.LastOrderDate}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-slate-400">
        <div>
          Showing <span className="font-semibold text-slate-200">{Math.min(total, (page - 1) * pageSize + 1)}</span> to{' '}
          <span className="font-semibold text-slate-200">{Math.min(total, page * pageSize)}</span> of{' '}
          <span className="font-semibold text-slate-200">{total}</span> customers
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2 font-medium">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
