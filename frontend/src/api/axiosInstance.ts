import axios from 'axios';

const VITE_API_BASE_URL = import.meta.env.VITE_SERVER_URL;
const base = VITE_API_BASE_URL || '';
const baseURL = `${base}/api`;

const apiClient = axios.create({
  baseURL: baseURL,
  withCredentials: true,
});

export default apiClient;
