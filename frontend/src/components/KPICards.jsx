import React from 'react';
import { DollarSign, ShoppingCart, Users, TrendingUp, Package, RefreshCw } from 'lucide-react';

export default function KPICards({ kpis, isLoading }) {
  if (isLoading || !kpis) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="glass-card p-5 rounded-2xl animate-pulse h-32 flex flex-col justify-between">
            <div className="h-4 bg-slate-800 rounded w-1/2"></div>
            <div className="h-8 bg-slate-800 rounded w-3/4"></div>
            <div className="h-3 bg-slate-800/60 rounded w-1/3"></div>
          </div>
        ))}
      </div>
    );
  }

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val || 0);

  const formatNumber = (val) =>
    new Intl.NumberFormat('en-US').format(val || 0);

  const cardItems = [
    {
      id: 'revenue',
      title: 'Total Gross Revenue',
      value: formatCurrency(kpis.total_revenue),
      subtext: `${formatNumber(kpis.total_items_sold)} units sold`,
      icon: DollarSign,
      iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      trendColor: 'text-emerald-400',
    },
    {
      id: 'orders',
      title: 'Total Net Orders',
      value: formatNumber(kpis.total_orders),
      subtext: `${kpis.cancelled_orders || 0} returned / cancelled`,
      icon: ShoppingCart,
      iconBg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      trendColor: 'text-indigo-400',
    },
    {
      id: 'customers',
      title: 'Active Unique Customers',
      value: formatNumber(kpis.active_customers),
      badge: `${kpis.returning_customer_rate}% repeat buyers`,
      subtext: 'Unique purchasing customer IDs',
      icon: Users,
      iconBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      trendColor: 'text-cyan-400',
    },
    {
      id: 'aov',
      title: 'Avg Order Value (AOV)',
      value: formatCurrency(kpis.avg_order_value),
      subtext: 'Revenue divided by order volume',
      icon: TrendingUp,
      iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      trendColor: 'text-amber-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cardItems.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.id}
            className="glass-card p-5 rounded-2xl transition-all duration-300 relative overflow-hidden group"
          >
            {/* Background Glow */}
            <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-indigo-500/5 group-hover:bg-indigo-500/10 transition-all duration-500 blur-xl pointer-events-none"></div>

            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-400">{item.title}</span>
              <div className={`p-2.5 rounded-xl border ${item.iconBg}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                {item.value}
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span>{item.subtext}</span>
                {item.badge && (
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 font-semibold border border-cyan-500/20 text-[10px]">
                    {item.badge}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
