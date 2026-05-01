import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true
});

let refreshing = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original?._retry && !original?.url?.includes('/auth/')) {
      original._retry = true;
      refreshing = refreshing || api.post('/auth/refresh').finally(() => (refreshing = null));
      await refreshing;
      return api(original);
    }
    return Promise.reject(error);
  }
);

export function messageFromError(error) {
  return error.response?.data?.message || 'Something went wrong';
}
