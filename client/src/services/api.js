import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

API.interceptors.request.use(config => {
  const token = localStorage.getItem('mhj_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const register    = (data) => API.post('/auth/register', data);
export const login       = (data) => API.post('/auth/login', data);
export const getMe       = ()     => API.get('/auth/me');
export const getEntries  = ()     => API.get('/entries');
export const createEntry = (data) => API.post('/entries', data);
export const deleteEntry = (id)   => API.delete(`/entries/${id}`);