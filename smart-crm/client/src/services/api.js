import axios from 'axios';

// Shared Axios client configured for SmartCRM API (live calls begin in Phase 8)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
