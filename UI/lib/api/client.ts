/**
 * OCDS API Client
 * Axios-based HTTP client with retry logic and error handling
 */

import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';
import { API_CONFIG } from './config';

// ============================================================================
// Error Types
// ============================================================================

export class APIError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public endpoint: string,
    public retryable: boolean = true,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'APIError';
  }
}

// ============================================================================
// Retry Logic
// ============================================================================

async function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function withRetry<T>(
  fn: () => Promise<T>,
  maxAttempts: number = API_CONFIG.RETRY_ATTEMPTS,
  delayMs: number = API_CONFIG.RETRY_DELAY
): Promise<T> {
  let lastError: Error = new Error('Unknown error');

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      // Don't retry if it's a non-retryable error
      if (error instanceof APIError && !error.retryable) {
        throw error;
      }

      // Don't retry on client errors (4xx except 429)
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status && status >= 400 && status < 500 && status !== 429) {
          throw error;
        }
      }

      if (attempt < maxAttempts) {
        // Exponential backoff
        const backoffDelay = delayMs * Math.pow(2, attempt - 1);
        console.warn(`API request failed (attempt ${attempt}/${maxAttempts}), retrying in ${backoffDelay}ms...`);
        await delay(backoffDelay);
      }
    }
  }

  throw lastError;
}

// ============================================================================
// Axios Client Instance
// ============================================================================

const createClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_CONFIG.BASE_URL,
    timeout: API_CONFIG.TIMEOUT,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  });

  // Request interceptor
  client.interceptors.request.use(
    (config) => {
      // Log requests in development
      if (process.env.NODE_ENV === 'development') {
        console.log(`[OCDS API] ${config.method?.toUpperCase()} ${config.url}`, config.params || '');
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor
  client.interceptors.response.use(
    (response) => {
      // Log responses in development
      if (process.env.NODE_ENV === 'development') {
        console.log(`[OCDS API] Response ${response.status} from ${response.config.url}`);
      }
      return response;
    },
    (error: AxiosError) => {
      const endpoint = error.config?.url || 'unknown';
      const status = error.response?.status || 500;
      const message = (error.response?.data as any)?.message || error.message;

      // Determine if error is retryable
      const retryable = status >= 500 || status === 429;

      throw new APIError(
        message,
        status,
        endpoint,
        retryable,
        error
      );
    }
  );

  return client;
};

// Singleton client instance
let clientInstance: AxiosInstance | null = null;

export const getClient = (): AxiosInstance => {
  if (!clientInstance) {
    clientInstance = createClient();
  }
  return clientInstance;
};

// ============================================================================
// HTTP Methods with Retry
// ============================================================================

export async function get<T>(
  endpoint: string,
  params?: Record<string, any>,
  config?: AxiosRequestConfig
): Promise<T> {
  return withRetry(async () => {
    const response = await getClient().get<T>(endpoint, { ...config, params });
    return response.data;
  });
}

export async function post<T>(
  endpoint: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> {
  return withRetry(async () => {
    const response = await getClient().post<T>(endpoint, data, config);
    return response.data;
  });
}

// ============================================================================
// Health Check
// ============================================================================

export async function checkAPIHealth(): Promise<boolean> {
  try {
    const response = await getClient().get(API_CONFIG.ENDPOINTS.HEALTH, {
      timeout: 5000, // Shorter timeout for health check
    });
    return response.data?.status === 'healthy';
  } catch {
    return false;
  }
}

export default {
  get,
  post,
  getClient,
  checkAPIHealth,
  APIError,
};
