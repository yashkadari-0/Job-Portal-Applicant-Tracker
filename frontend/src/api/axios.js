import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8081',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('job-portal-auth');
  if (token) {
    const auth = JSON.parse(token);
    if (auth.token) config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});

export default api;