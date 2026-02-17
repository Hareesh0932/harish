import axios from 'axios';

// Use relative URL when proxied, or absolute when needed
const API_BASE_URL = import.meta.env.DEV 
  ? '/api'  // Use proxy in development
  : 'http://localhost:3001/api';  // Direct URL in production

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

export default apiClient;

