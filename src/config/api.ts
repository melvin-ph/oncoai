/**
 * ONCO AI - API Configuration
 * Centralized endpoint configuration for backend model service.
 */

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_URL as string) || 'http://localhost:8000';

export const API_ENDPOINTS = {
  HEALTH: `${API_BASE_URL}/health`,
  ANALYZE: `${API_BASE_URL}/api/analyze`,
  PREDICT: `${API_BASE_URL}/predict`,
  SURROUNDING: `${API_BASE_URL}/analyze-surrounding`,
};
