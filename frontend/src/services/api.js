//const BASE_URL = '/api';
const BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

export async function fetchKPIs(filters = {}) {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('start_date', filters.startDate);
  if (filters.endDate) params.append('end_date', filters.endDate);
  if (filters.category) params.append('category', filters.category);

  const res = await fetch(`${BASE_URL}/kpis?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch KPI summary');
  return res.json();
}

export async function fetchRevenueTrend(filters = {}, granularity = 'monthly') {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('start_date', filters.startDate);
  if (filters.endDate) params.append('end_date', filters.endDate);
  if (filters.category) params.append('category', filters.category);
  params.append('granularity', granularity);

  const res = await fetch(`${BASE_URL}/revenue-trend?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch revenue trend');
  return res.json();
}

export async function fetchTopProducts(filters = {}, topN = 10) {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('start_date', filters.startDate);
  if (filters.endDate) params.append('end_date', filters.endDate);
  if (filters.category) params.append('category', filters.category);
  params.append('top_n', topN);

  const res = await fetch(`${BASE_URL}/top-products?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch top products');
  return res.json();
}

export async function fetchCategories() {
  const res = await fetch(`${BASE_URL}/categories`);
  if (!res.ok) throw new Error('Failed to fetch categories');
  return res.json();
}

export async function fetchRFMSegmentation(filters = {}) {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('start_date', filters.startDate);
  if (filters.endDate) params.append('end_date', filters.endDate);

  const res = await fetch(`${BASE_URL}/rfm-segmentation?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch RFM segmentation');
  return res.json();
}

export async function fetchCustomers(filters = {}, page = 1, pageSize = 15, search = '', segment = 'All') {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('start_date', filters.startDate);
  if (filters.endDate) params.append('end_date', filters.endDate);
  if (segment && segment !== 'All') params.append('segment', segment);
  if (search) params.append('search', search);
  params.append('page', page);
  params.append('page_size', pageSize);

  const res = await fetch(`${BASE_URL}/customers?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch customer table');
  return res.json();
}
