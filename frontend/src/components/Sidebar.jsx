import React from 'react';
import { Filter, Calendar, Tag, Users, RotateCcw, ChevronDown } from 'lucide-react';

export default function Sidebar({
  categories = [],
  filters,
  onFilterChange,
  onResetFilters
}) {
  const datePresets = [
    { label: 'All Time', start: '', end: '' },
    { label: 'Q1 (Jan-Mar)', start: '2025-01-01', end: '2025-03-31' },
    { label: 'Q2 (Apr-Jun)', start: '2025-04-01', end: '2025-06-30' },
    { label: 'Q3 (Jul-Sep)', start: '2025-07-01', end: '2025-09-30' },
    { label: 'Q4 (Oct-Dec)', start: '2025-10-01', end: '2025-12-31' },
  ];

  const handlePresetSelect = (preset) => {
    onFilterChange({
      ...filters,
      startDate: preset.start,
      endDate: preset.end
    });
  };

  return (
    <aside className="w-full lg:w-72 glass-panel border-r border-slate-800/80 p-5 flex flex-col gap-6 shrink-0">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2 text-indigo-400 font-semibold text-sm">
          <Filter className="h-4 w-4" />
          <span>Dashboard Filters</span>
        </div>
        <button
          onClick={onResetFilters}
          className="text-xs text-slate-400 hover:text-indigo-400 flex items-center gap-1 transition-colors cursor-pointer"
          title="Reset all filters"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Date Range Controls */}
      <div className="space-y-3">
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 text-indigo-400" />
          <span>Date Range Filter</span>
        </label>

        {/* Presets */}
        <div className="grid grid-cols-2 gap-1.5">
          {datePresets.map((p) => {
            const isActive = filters.startDate === p.start && filters.endDate === p.end;
            return (
              <button
                key={p.label}
                onClick={() => handlePresetSelect(p)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all text-left truncate cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/50 shadow-sm'
                    : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">Start</span>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => onFilterChange({ ...filters, startDate: e.target.value })}
              className="w-full bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">End</span>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => onFilterChange({ ...filters, endDate: e.target.value })}
              className="w-full bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Product Category Filter */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-2">
          <Tag className="h-3.5 w-3.5 text-indigo-400" />
          <span>Product Category</span>
        </label>
        <div className="relative">
          <select
            value={filters.category}
            onChange={(e) => onFilterChange({ ...filters, category: e.target.value })}
            className="w-full appearance-none bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat} className="bg-slate-900 text-slate-200">
                {cat}
              </option>
            ))}
          </select>
          <ChevronDown className="h-4 w-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
        </div>
      </div>

      {/* Customer Segment Filter */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-2">
          <Users className="h-3.5 w-3.5 text-indigo-400" />
          <span>RFM Customer Segment</span>
        </label>
        <div className="relative">
          <select
            value={filters.segment}
            onChange={(e) => onFilterChange({ ...filters, segment: e.target.value })}
            className="w-full appearance-none bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
          >
            {[
              'All',
              'Champions',
              'Loyal Customers',
              'Potential Loyalists',
              'New Customers',
              'Needs Attention',
              'At Risk',
              'Cant Lose Them',
              'Hibernating / Lost'
            ].map((seg) => (
              <option key={seg} value={seg} className="bg-slate-900 text-slate-200">
                {seg}
              </option>
            ))}
          </select>
          <ChevronDown className="h-4 w-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
        </div>
      </div>

      {/* Information Helper Box */}
      <div className="mt-auto p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-800/30 text-xs space-y-1.5 text-indigo-200/80">
        <p className="font-semibold text-indigo-300 flex items-center gap-1.5">
          <span>💡 Analyst Tip</span>
        </p>
        <p className="text-[11px] leading-relaxed">
          Filters dynamically update all KPI indicators, revenue time series, product leaderboards, and customer RFM profiles.
        </p>
      </div>
    </aside>
  );
}
