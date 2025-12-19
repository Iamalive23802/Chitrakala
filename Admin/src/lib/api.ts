// API client for backend communication
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function apiRequest(endpoint: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Network error');
  }
}

export const api = {
  // Health check
  health: () => apiRequest('/health', { method: 'GET' }),

  // Auth endpoints
  signUp: (phone: string, password: string) =>
    apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ phone, password }),
    }),

  login: (phone: string, password: string) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, password }),
    }),

  sendOTP: (phone: string) =>
    apiRequest('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    }),

  verifyOTP: (phone: string, otp: string) =>
    apiRequest('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, otp }),
    }),

  completeProfile: (userId: string, profileData: any) =>
    apiRequest('/auth/complete-profile', {
      method: 'PUT',
      body: JSON.stringify({ userId, ...profileData }),
    }),

  getProfile: (userId: string) =>
    apiRequest(`/auth/profile/${userId}`, {
      method: 'GET',
    }),

  // Admin-specific endpoints (to be added to backend)
  // For now, we'll use these placeholders that can be implemented later
  getAllUsers: () => apiRequest('/admin/users', { method: 'GET' }),
  getUserStats: () => apiRequest('/admin/stats/users', { method: 'GET' }),
  getRevenueStats: () => apiRequest('/admin/stats/revenue', { method: 'GET' }),
  getTemplatesStats: () => apiRequest('/admin/stats/templates', { method: 'GET' }),
  getRecentTransactions: () => apiRequest('/admin/transactions/recent', { method: 'GET' }),

  // Category management endpoints
  getCategories: () => apiRequest('/admin/categories', { method: 'GET' }),
  createCategory: (categoryData: any) => apiRequest('/admin/categories', {
    method: 'POST',
    body: JSON.stringify(categoryData),
  }),
  updateCategory: (id: string, categoryData: any) => apiRequest(`/admin/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(categoryData),
  }),
  deleteCategory: (id: string) => apiRequest(`/admin/categories/${id}`, {
    method: 'DELETE',
  }),

  // Template management endpoints
  createTemplate: (formData: FormData) => {
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
    return fetch(`${API_BASE_URL}/admin/templates`, {
      method: 'POST',
      body: formData,
    }).then(res => {
      if (!res.ok) {
        return res.json().then(err => Promise.reject(err));
      }
      return res.json();
    });
  },
  getTemplates: (params?: { category?: string; status?: string; search?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.category) queryParams.append('category', params.category);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.search) queryParams.append('search', params.search);
    const query = queryParams.toString();
    return apiRequest(`/admin/templates${query ? `?${query}` : ''}`, { method: 'GET' });
  },
  getTemplate: (id: string) => apiRequest(`/admin/templates/${id}`, { method: 'GET' }),
  updateTemplate: (id: string, templateData: any) => apiRequest(`/admin/templates/${id}`, {
    method: 'PUT',
    body: JSON.stringify(templateData),
  }),
  deleteTemplate: (id: string) => apiRequest(`/admin/templates/${id}`, {
    method: 'DELETE',
  }),
};

