import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import KPICards from './components/KPICards';
import RevenueTrendChart from './components/RevenueTrendChart';
import TopProductsChart from './components/TopProductsChart';
import CustomerSegmentationChart from './components/CustomerSegmentationChart';
import CustomerTable from './components/CustomerTable';
import {
  fetchKPIs,
  fetchRevenueTrend,
  fetchTopProducts,
  fetchCategories,
  fetchRFMSegmentation,
  fetchCustomers
} from './services/api';

export default function App() {
  // Global Filters
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    category: 'All',
    segment: 'All'
  });

  const [granularity, setGranularity] = useState('monthly');
  const [categories, setCategories] = useState(['All']);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Data states
  const [kpis, setKpis] = useState(null);
  const [revenueTrend, setRevenueTrend] = useState([]);
  const [topProductsData, setTopProductsData] = useState({ products: [], categories: [] });
  const [rfmData, setRfmData] = useState({ segments_summary: [], customers: [] });

  // Customer Table state
  const [customerTableData, setCustomerTableData] = useState({ total: 0, customers: [] });
  const [customerPage, setCustomerPage] = useState(1);
  const [customerSearch, setCustomerSearch] = useState('');

  // Loading states
  const [loadingKpis, setLoadingKpis] = useState(true);
  const [loadingTrend, setLoadingTrend] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingRFM, setLoadingRFM] = useState(true);
  const [loadingTable, setLoadingTable] = useState(true);

  // Fetch Categories on mount
  useEffect(() => {
    fetchCategories()
      .then((data) => setCategories(data.categories || ['All']))
      .catch((err) => console.warn('Using default categories', err));
  }, []);

  // Main Data Refresh Handler
  const loadDashboardData = async () => {
    setIsRefreshing(true);
    setLoadingKpis(true);
    setLoadingTrend(true);
    setLoadingProducts(true);
    setLoadingRFM(true);

    try {
      // Parallel API calls
      const [kpiRes, trendRes, prodRes, rfmRes] = await Promise.all([
        fetchKPIs(filters),
        fetchRevenueTrend(filters, granularity),
        fetchTopProducts(filters, 10),
        fetchRFMSegmentation(filters)
      ]);

      setKpis(kpiRes);
      setRevenueTrend(trendRes);
      setTopProductsData(prodRes);
      setRfmData(rfmRes);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoadingKpis(false);
      setLoadingTrend(false);
      setLoadingProducts(false);
      setLoadingRFM(false);
      setIsRefreshing(false);
    }
  };

  // Trigger main data update whenever filters or granularity change
  useEffect(() => {
    loadDashboardData();
  }, [filters.startDate, filters.endDate, filters.category, granularity]);

  // Customer table fetch handler
  useEffect(() => {
    setLoadingTable(true);
    fetchCustomers(filters, customerPage, 12, customerSearch, filters.segment)
      .then((data) => {
        setCustomerTableData(data);
      })
      .catch((err) => console.error('Error fetching customer directory:', err))
      .finally(() => setLoadingTable(false));
  }, [filters, customerPage, customerSearch]);

  const handleResetFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      category: 'All',
      segment: 'All'
    });
    setCustomerSearch('');
    setCustomerPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Header onRefresh={loadDashboardData} isRefreshing={isRefreshing} />

      <div className="flex-1 flex flex-col lg:flex-row max-w-[1600px] w-full mx-auto p-4 sm:p-6 gap-6">
        {/* Left Filter Sidebar */}
        <Sidebar
          categories={categories}
          filters={filters}
          onFilterChange={(newFilters) => {
            setFilters(newFilters);
            setCustomerPage(1);
          }}
          onResetFilters={handleResetFilters}
        />

        {/* Main Dashboard Content Area */}
        <main className="flex-1 space-y-6 overflow-hidden">
          {/* KPI Summary Grid */}
          <KPICards kpis={kpis} isLoading={loadingKpis} />

          {/* Revenue Trend & Top Products Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RevenueTrendChart
              trendData={revenueTrend}
              granularity={granularity}
              onGranularityChange={setGranularity}
              isLoading={loadingTrend}
            />
            <TopProductsChart
              productsData={topProductsData.products}
              categoriesData={topProductsData.categories}
              isLoading={loadingProducts}
            />
          </div>

          {/* Customer RFM Segmentation & Scatter Matrix */}
          <CustomerSegmentationChart
            rfmData={rfmData}
            selectedSegment={filters.segment}
            onSegmentSelect={(seg) => setFilters({ ...filters, segment: seg })}
            isLoading={loadingRFM}
          />

          {/* Paginated Customer Table */}
          <CustomerTable
            customers={customerTableData.customers}
            total={customerTableData.total}
            page={customerPage}
            pageSize={12}
            onPageChange={setCustomerPage}
            search={customerSearch}
            onSearchChange={setCustomerSearch}
            segment={filters.segment}
            onSegmentChange={(seg) => setFilters({ ...filters, segment: seg })}
            isLoading={loadingTable}
          />
        </main>
      </div>

      {/* Clean Footer */}
      <footer className="border-t border-slate-900 py-4 px-6 text-center text-xs text-slate-400">
        E-Commerce Sales & Customer Analytics Portfolio • Built with React, Tailwind CSS, Recharts, Pandas & FastAPI
      </footer>
    </div>
  );
}
