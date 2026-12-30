import axios from 'axios';

// Live site: same-domain /api (proxied by vercel.json), so iPhone keeps the login cookie.
const apiUrl = import.meta.env.DEV
  ? import.meta.env.VITE_API_URL || 'http://localhost:5000'
  : '/api';

const baseURL = apiUrl.replace(/\/+$/, '').endsWith('/api')
  ? apiUrl.replace(/\/+$/, '')
  : `${apiUrl.replace(/\/+$/, '')}/api`;

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

export default api;