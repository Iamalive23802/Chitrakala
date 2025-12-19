// API client for backend communication
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

async function apiRequest(endpoint: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();
    return data;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Network error');
  }
}

export const api = {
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
};

