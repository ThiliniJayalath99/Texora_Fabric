import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;

    // Ignore 401 for login endpoint
    const isLoginRequest = originalRequest?.url?.includes('/api/auth/login');

    if (!isLoginRequest && error.response?.status === 401) {
      alert('Session expired. Please log in again.');

      localStorage.removeItem('token');
      window.location.href = '/login';
      window.location.reload();
    }

    return Promise.reject(error);
  }
);

export const login = async (credentials: any) => {
  try {
    const { data } = await api.post('/api/auth/login', credentials);
    localStorage.setItem('token', data.access_token);
    window.dispatchEvent(new Event('storage'));
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.detail || 'Login failed');
  }
};

export const register = async (userData: any) => {
  try {
    await api.post('/api/auth/register', userData);
  } catch (error: any) {
    throw new Error(error.response?.data?.detail || 'Registration failed');
  }
};

export const getProfile = async () => {
  try {
    const { data } = await api.get('/api/users/me');
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.detail || 'Failed to fetch profile');
  }
};

export const savePreferences = async (preferences: any) => {
  try {
    await api.put('/api/users/preferences', { preferences });
  } catch (error: any) {
    throw new Error(error.response?.data?.detail || 'Failed to save preferences');
  }
};

export const getRecommendations = async (payload: any) => {
  try {
    const { data } = await api.post('/api/recommendations', payload);
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.detail || 'Failed to get recommendations');
  }
};

export async function getCurrentWeather(lat: number, lon: number) {
  const res = await api.get("/weather/current", { params: { lat, lon } });
  return res.data as {
    temperature_c: number;
    relative_humidity: number;
    windspeed: number;
  };
}

export const getAIAgentRecommendations = async (cardData: any[]) => {
  try {
    const { data } = await api.post('/api/ai-agent', { card_data: cardData });
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.detail || 'Failed to get AI recommendations');
  }
};

export const updateUserProfile = async (userData: { gender: string; age: number }) => {
  try {
    await api.patch('/api/users/me', userData);
  } catch (error: any) {
    throw new Error(error.response?.data?.detail || 'Failed to update user profile');
  }
};

export const submitFeedback = async (feedback: { message: string }) => {
  try {
    await api.post('/api/feedback', feedback);
  } catch (error: any) {
    throw new Error(error.response?.data?.detail || 'Failed to submit feedback');
  }
};

export const deleteFeedback = async (feedbackId: string) => {
  try {
    await api.delete(`/api/feedback/${feedbackId}`);
  } catch (error: any) {
    throw new Error(error.response?.data?.detail || 'Failed to delete feedback');
  }
};

export default api;