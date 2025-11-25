import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

// Type definitions
export interface DashboardSummary {
  total_customers: number
  total_products: number
  total_purchases: number
  total_revenue: number
  revenue_30d: number
  revenue_growth_30d: number
  active_customers_30d: number
  new_customers_30d: number
  database_status: string
}

export interface CustomerSegment {
  segment_name: string
  customer_count: number
  percentage: number
  avg_lifetime_value?: number
  avg_purchase_frequency?: number
  total_revenue?: number
}

export interface RevenueData {
  total_revenue: number
  order_count: number
  avg_order_value: number
  growth_rate: number
  daily_revenue: Array<{
    date: string
    revenue: number
    orders: number
  }>
}

export interface Product {
  sku: string
  title: string
  category?: string
  brand?: string
  price?: number
  rating?: number
  review_count?: number
}

export interface Customer {
  customer_id: string
  email?: string
  name?: string
  segment?: string
  lifetime_value?: number
  purchase_count?: number
}

export interface Recommendation {
  sku: string
  title: string
  price?: number
  category?: string
  score: number
  confidence: number
  algorithm?: string
}

export interface HealthCheck {
  status: string
  database: string
  timestamp: string
  version: string
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
})

// Add response interceptor for error handling (dev-friendly)
api.interceptors.response.use(
  response => response.data,
  (error: AxiosError) => {
    console.error('API Error:', error)
    // Return mock data if API is unreachable or returns non-2xx
    if (
      error.code === 'ECONNREFUSED' ||
      error.code === 'ERR_NETWORK' ||
      (error.response && error.response.status >= 400 && error.response.status < 600)
    ) {
      console.warn('API unavailable or returned error, using mock data where possible')
      const config = error.config as InternalAxiosRequestConfig
      return Promise.resolve(getMockData(config?.url || ''))
    }
    return Promise.reject(error)
  }
)

// Mock data fallback
const getMockData = (url: string): DashboardSummary | CustomerSegment[] | RevenueData | unknown[] => {
  if (url?.includes('dashboard-summary')) {
    return {
      total_customers: 12543,
      total_products: 3421,
      total_purchases: 45632,
      total_revenue: 2456789,
      revenue_30d: 245678,
      revenue_growth_30d: 23.5,
      active_customers_30d: 3456,
      new_customers_30d: 234,
      database_status: 'operational',
    }
  }
  if (url?.includes('customer-segments')) {
    return [
      { segment_name: 'Champions', customer_count: 2450, percentage: 24.5 },
      { segment_name: 'Loyal', customer_count: 3200, percentage: 32 },
      { segment_name: 'Potential', customer_count: 1800, percentage: 18 },
    ]
  }
  if (url?.includes('revenue')) {
    // Generate 30 days of revenue data
    const days = 30
    const data = []
    const baseRevenue = 5000

    for (let i = 0; i < days; i++) {
      const date = new Date()
      date.setDate(date.getDate() - (days - i))
      data.push({
        date: date.toISOString(),
        revenue: baseRevenue + Math.random() * 3000 + (i * 50),
        orders: Math.floor(50 + Math.random() * 30 + (i * 2)),
      })
    }

    return {
      total_revenue: 234500,
      order_count: 4567,
      avg_order_value: 51.23,
      growth_rate: 23.5,
      daily_revenue: data,
    }
  }
  return []
}

// API functions with proper return types
export const fetchDashboardSummary = async (): Promise<DashboardSummary> => {
  return api.get('/analytics/dashboard-summary')
}

export const fetchCustomerSegments = async (): Promise<CustomerSegment[]> => {
  return api.get('/analytics/customer-segments')
}

export const fetchRevenueAnalytics = async (startDate?: Date, endDate?: Date): Promise<RevenueData> => {
  const body: Record<string, string> = {}
  if (startDate) body.start_date = startDate.toISOString()
  if (endDate) body.end_date = endDate.toISOString()
  return api.post('/analytics/revenue', body)
}

export const fetchProducts = async (limit = 50, offset = 0, category?: string): Promise<Product[]> => {
  const params: Record<string, string | number> = {
    limit,
    offset
  }
  if (category) params.category = category
  return api.get('/products', { params })
}

export const fetchCustomers = async (limit = 50, offset = 0, segment?: string): Promise<Customer[]> => {
  const params: Record<string, string | number> = {
    limit,
    offset
  }
  if (segment) params.segment = segment
  return api.get('/customers', { params })
}

export const fetchRecommendations = async (
  customerId: string,
  algorithm = 'hybrid',
  limit = 10,
  includeExplanation = false
): Promise<Recommendation[]> => {
  return api.post('/recommendations', {
    customer_id: customerId,
    algorithm,
    limit,
    include_explanation: includeExplanation
  })
}

export const checkHealth = async (): Promise<HealthCheck> => {
  return api.get('/health')
}

export default api