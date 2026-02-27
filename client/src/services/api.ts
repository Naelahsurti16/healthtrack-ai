import axios from 'axios';
import { Capacitor } from '@capacitor/core';

// Backend URL Configuration
// TODO: After deploying backend, change DEPLOYED_BACKEND_URL to your deployed URL
// Example: 'https://healthtrack-production.up.railway.app/api'
// Example: 'https://healthtrack-backend.onrender.com/api'
const DEPLOYED_BACKEND_URL: string = ''; // Leave empty to use 10.0.2.2 for Android emulator, or set ngrok URL for real device
const LOCAL_NETWORK_IP = '10.47.98.123'; // Your computer's local IP for testing

// Use deployed backend URL if set, otherwise use local network IP for mobile
const getBaseURL = () => {
  if (Capacitor.isNativePlatform()) {
    // For Android emulator, use 10.0.2.2 (special IP to access host's localhost)
    // For real device, use deployed URL (ngrok) or network IP
    // If DEPLOYED_BACKEND_URL is set, use it (for real device with ngrok)
    // Otherwise, use 10.0.2.2 for emulator or network IP for real device
    if (DEPLOYED_BACKEND_URL) {
      return DEPLOYED_BACKEND_URL;
    }
    // Use 10.0.2.2 for Android emulator (works when running on emulator)
    return `http://10.0.2.2:5000/api`;
  }
  // Web browser - use localhost
  return process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
};

const API_URL = getBaseURL();

// Helper to get base server URL (without /api)
export const getServerURL = () => {
  if (DEPLOYED_BACKEND_URL && DEPLOYED_BACKEND_URL.trim().length > 0) {
    return DEPLOYED_BACKEND_URL.replace('/api', '');
  }
  
  if (Capacitor.isNativePlatform()) {
    // Android emulator uses 10.0.2.2 to access host machine's localhost
    return `http://10.0.2.2:5000`;
  }
  return process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';
};

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Don't set Content-Type for FormData (browser will set it with boundary)
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

export default api;
