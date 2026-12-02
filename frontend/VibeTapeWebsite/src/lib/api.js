import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export function errorMessage(error, fallback) {
  return error?.response?.data?.error || fallback;
}

export const recommend = (userPrompt) =>
  axios.post(`${BASE}/api/recommend`, { userPrompt }).then((r) => r.data);

export const tune = (params) =>
  axios.post(`${BASE}/api/tune`, params).then((r) => r.data);

export const byArtist = (artistName) =>
  axios.post(`${BASE}/api/artist`, { artistName }).then((r) => r.data);
