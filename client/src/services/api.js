import axios from 'axios';
import { API_URL } from '../constants/index.js';

// Auth uses secure HTTP-only cookies set by the backend (see server/src/utils/generateToken.js).
// withCredentials ensures the cookie is sent on every request — no token handling needed here.
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export function extractErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    (Array.isArray(error?.response?.data?.error)
      ? error.response.data.error.map((e) => e.message).join(', ')
      : null) ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
}
