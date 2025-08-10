// API Client for Em & Essence Cosmetics

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

// Generic API request handler
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;

  const defaultOptions: RequestInit = {
    headers: {
      "Content-Type": "application/json",
    },
  };

  const response = await fetch(url, { ...defaultOptions, ...options });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `HTTP error! status: ${response.status}`,
    );
  }

  return response.json();
};

// Product API
export const productApi = {
  getAll: () => apiRequest("/products"),

  getById: (id: number) => apiRequest(`/products/${id}`),

  create: (product: {
    name: string;
    price: number;
    quantity_available: number;
    category: string;
    low_stock_threshold?: number;
    description?: string;
    sku?: string;
  }) =>
    apiRequest("/products", {
      method: "POST",
      body: JSON.stringify(product),
    }),

  update: (
    id: number,
    product: {
      name: string;
      price: number;
      quantity_available: number;
      category: string;
      low_stock_threshold?: number;
      description?: string;
      sku?: string;
    },
  ) =>
    apiRequest(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(product),
    }),

  updateQuantity: (id: number, quantity_sold: number) =>
    apiRequest(`/products/${id}/quantity`, {
      method: "PATCH",
      body: JSON.stringify({ quantity_sold }),
    }),

  delete: (id: number) =>
    apiRequest(`/products/${id}`, {
      method: "DELETE",
    }),

  getLowStock: () => apiRequest("/products/low-stock"),

  search: (query: string, category?: string) => {
    const params = new URLSearchParams({ q: query });
    if (category) params.append("category", category);
    return apiRequest(`/products/search?${params.toString()}`);
  },
};

// Customer API
export const customerApi = {
  getAll: (filters?: {
    status?: "active" | "inactive";
    tier?: "bronze" | "silver" | "gold" | "platinum";
    search?: string;
  }) => {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.tier) params.append("tier", filters.tier);
    if (filters?.search) params.append("search", filters.search);

    const queryString = params.toString();
    return apiRequest(`/customers${queryString ? `?${queryString}` : ""}`);
  },

  getById: (id: number) => apiRequest(`/customers/${id}`),

  create: (customer: {
    name: string;
    email: string;
    phone: string;
    address?: string;
    notes?: string;
  }) =>
    apiRequest("/customers", {
      method: "POST",
      body: JSON.stringify(customer),
    }),

  update: (
    id: number,
    customer: {
      name: string;
      email: string;
      phone: string;
      address?: string;
      status?: "active" | "inactive";
      notes?: string;
    },
  ) =>
    apiRequest(`/customers/${id}`, {
      method: "PUT",
      body: JSON.stringify(customer),
    }),

  delete: (id: number) =>
    apiRequest(`/customers/${id}`, {
      method: "DELETE",
    }),

  getPurchaseHistory: (id: number, limit = 10, offset = 0) =>
    apiRequest(`/customers/${id}/purchases?limit=${limit}&offset=${offset}`),

  updateSpending: (id: number, amount: number, increment_orders = true) =>
    apiRequest(`/customers/${id}/spending`, {
      method: "PATCH",
      body: JSON.stringify({ amount, increment_orders }),
    }),

  getAnalytics: () => apiRequest("/customers/analytics"),

  bulkImport: (
    customers: Array<{
      name: string;
      email: string;
      phone: string;
      address?: string;
      notes?: string;
    }>,
  ) =>
    apiRequest("/customers/bulk-import", {
      method: "POST",
      body: JSON.stringify({ customers }),
    }),
};

// Sales API
export const salesApi = {
  getAll: (filters?: {
    status?: "completed" | "refunded" | "pending";
    customer_id?: number;
    cashier_id?: number;
    start_date?: string;
    end_date?: string;
    limit?: number;
    offset?: number;
  }) => {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.customer_id)
      params.append("customer_id", filters.customer_id.toString());
    if (filters?.cashier_id)
      params.append("cashier_id", filters.cashier_id.toString());
    if (filters?.start_date) params.append("start_date", filters.start_date);
    if (filters?.end_date) params.append("end_date", filters.end_date);
    if (filters?.limit) params.append("limit", filters.limit.toString());
    if (filters?.offset) params.append("offset", filters.offset.toString());

    const queryString = params.toString();
    return apiRequest(`/sales${queryString ? `?${queryString}` : ""}`);
  },

  getById: (id: number) => apiRequest(`/sales/${id}`),

  create: (sale: {
    customer_id?: number;
    cashier_id?: number;
    items: Array<{
      product_id: number;
      quantity: number;
      unit_price: number;
    }>;
    payment_method?: "cash" | "card" | "transfer";
    notes?: string;
    offline_id?: string;
  }) =>
    apiRequest("/sales", {
      method: "POST",
      body: JSON.stringify(sale),
    }),

  refund: (id: number, reason?: string) =>
    apiRequest(`/sales/${id}/refund`, {
      method: "PATCH",
      body: JSON.stringify({ reason }),
    }),

  getAnalytics: (period: "today" | "week" | "month" | "year" = "today") =>
    apiRequest(`/sales/analytics?period=${period}`),

  syncOffline: (sales: Array<any>) =>
    apiRequest("/sales/sync", {
      method: "POST",
      body: JSON.stringify({ sales }),
    }),
};

// General API utilities
export const api = {
  health: () => apiRequest("/health"),
  dbStatus: () => apiRequest("/db-status"),
};

// Error handling utility
export const handleApiError = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  return "An unexpected error occurred";
};

// Currency formatting utility
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(amount);
};

// Date formatting utility
export const formatDate = (date: string | Date): string => {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return dateObj.toLocaleDateString("en-NG");
};

export const formatDateTime = (date: string | Date): string => {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return dateObj.toLocaleString("en-NG");
};
