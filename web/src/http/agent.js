import axios from 'axios';

export const agent = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || '/api',
});

agent.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('gs_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

agent.interceptors.response.use(
  (resp) => resp,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('gs_token')) {
      localStorage.removeItem('gs_token');
      window.location.assign('/signin');
    }
    return Promise.reject(error);
  },
);
