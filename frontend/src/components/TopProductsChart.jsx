import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Package, PieChart as PieIcon, BarChart2 } from 'lucide-react';

export default function TopProductsChart({ productsData = [], categoriesData = [], isLoading }) {
  const [viewMode, setViewMode] = useState('products'); // 'products' or 'categories'

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val || 0);

  const COLORS = ['#6366F1', '#3B82F6', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#F97316', '#EC4899'];

  const CustomProductTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="glass-panel p-3.5 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1 min-w-44">
          <p className="font-bold text-slate-100">{data.ProductName}</p>
          <p className="text-indigo-300 font-medium">Category: {data.Category}</p>
          <div className="flex justify-between items-center text-emerald-400 font-semibold pt-1 border-t border-slate-700">
            <span>Revenue:</span>
            <span>{formatCurrency(data.total_revenue)}</span>
          </div>
          <div className="flex justify-between items-center text-slate-300">
            <span>Units Sold:</span>
            <span>{data.units_sold}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomCategoryTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="glass-panel p-3 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1">
          <p className="font-bold text-slate-100">{data.Category}</p>
          <p className="text-emerald-400 font-semibold">{formatCurrency(data.revenue)}</p>
          <p className="text-slate-400">{data.share_percentage}% of Total Revenue</p>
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
            <Package className="h-5 w-5 text-indigo-400" />
            <h2 className="text-base font-bold text-slate-100">Top Revenue Drivers</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Leaderboard of top-performing merchandise & category share.
          </p>
        </div>

        {/* View mode toggle */}
        <div className="flex items-center space-x-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
          <button
            onClick={() => setViewMode('products')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              viewMode === 'products' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart2 className="h-3.5 w-3.5" />
            <span>Top 10 Products</span>
          </button>
          <button
            onClick={() => setViewMode('categories')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              viewMode === 'categories' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <PieIcon className="h-3.5 w-3.5" />
            <span>Category Share</span>
          </button>
        </div>
      </div>

      <div className="h-72 w-full pt-2">
        {isLoading ? (
          <div className="h-full w-full flex items-center justify-center animate-pulse bg-slate-900/40 rounded-xl">
            <span className="text-xs text-slate-500">Loading Product Leaderboard...</span>
          </div>
        ) : viewMode === 'products' ? (
          productsData.length === 0 ? (
            <div className="h-full w-full flex items-center justify-center bg-slate-900/40 rounded-xl">
              <span className="text-xs text-slate-400">No products match current filters.</span>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={productsData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#64748B"
                  fontSize={11}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <YAxis
                  dataKey="ProductName"
                  type="category"
                  stroke="#94A3B8"
                  fontSize={10}
                  width={140}
                  tickFormatter={(val) => (val.length > 20 ? `${val.substring(0, 18)}...` : val)}
                />
                <Tooltip content={<CustomProductTooltip />} />
                <Bar dataKey="total_revenue" radius={[0, 6, 6, 0]} fill="#6366F1">
                  {productsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )
        ) : (
          /* Category Pie Chart */
          <div className="h-full w-full flex flex-col md:flex-row items-center justify-center gap-6">
            <div className="h-full w-full md:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoriesData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="revenue"
                  >
                    {categoriesData.map((entry, index) => (
                      <Cell key={`cell-cat-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomCategoryTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend list */}
            <div className="w-full md:w-1/2 space-y-2 max-h-60 overflow-y-auto pr-2">
              {categoriesData.map((cat, idx) => (
                <div key={cat.Category} className="flex items-center justify-between text-xs p-1.5 rounded-lg bg-slate-900/40 border border-slate-800">
                  <div className="flex items-center space-x-2 truncate">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    ></span>
                    <span className="text-slate-200 font-medium truncate">{cat.Category}</span>
                  </div>
                  <div className="text-right font-semibold text-slate-300">
                    {formatCurrency(cat.revenue)}
                    <span className="text-[10px] text-slate-500 ml-1.5">({cat.share_percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
