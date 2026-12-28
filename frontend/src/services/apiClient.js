/**
 * Centralized API Client for VIDHI-AI
 *
 * Handles:
 * - Build-time VITE_API_URL validation
 * - 60s request timeout via AbortController
 * - Exponential backoff retries for network errors and 502/503/504 (Render cold starts)
 * - Slow-request cold-start notice ("Server is waking up, this can take up to a minute…")
 * - Consistent, user-friendly HTTP & network error messages
 */

const RAW_API_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

if (!RAW_API_URL) {
  console.error('[VIDHI] VITE_API_URL is missing at build time. API requests will fail.');
}

const DEFAULT_TIMEOUT_MS = 60000;
const COLD_START_NOTICE_DELAY_MS = 4000;
const RETRYABLE_STATUSES = new Set([502, 503, 504]);

const coldStartListeners = new Set();
const authExpiredListeners = new Set();
let activeSlowRequests = 0;

function notifyColdStart(isWakingUp) {
  coldStartListeners.forEach((cb) => {
    try {
      cb(isWakingUp ? 'Server is waking up, this can take up to a minute…' : null);
    } catch {
      // Ignore listener errors
    }
  });
}

export function onColdStartNotice(callback) {
  coldStartListeners.add(callback);
  return () => coldStartListeners.delete(callback);
}

export function onUnauthorized(callback) {
  authExpiredListeners.add(callback);
  return () => authExpiredListeners.delete(callback);
}

export function getApiBaseUrl() {
  if (!RAW_API_URL) {
    throw new ApiError(
      'Application configuration error: VITE_API_URL is missing. Please set it and rebuild.',
      0,
      'CONFIG_ERROR'
    );
  }
  return RAW_API_URL;
}

export class ApiError extends Error {
  constructor(message, status = 0, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

function isNetworkFailure(err) {
  if (!err) return false;
  if (err.name === 'TypeError') return true;
  const msg = (err.message || '').toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('network error') ||
    msg.includes('networkerror') ||
    msg.includes('load failed') ||
    msg.includes('networkrequestfailed') ||
    msg.includes('connection refused')
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function parseErrorDetail(response) {
  try {
    const data = await response.json();
    if (typeof data?.detail === 'string' && data.detail.trim()) {
      return data.detail.trim();
    }
    if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
      return data.detail[0].msg;
    }
  } catch {
    // Response body is not JSON
  }
  return null;
}

function buildStatusError(status, detail, headers) {
  if (status === 401) {
    return new ApiError(detail || 'Your session has expired. Please sign in again.', 401, 'UNAUTHORIZED');
  }
  if (status === 403) {
    return new ApiError(detail || 'You do not have permission to perform this action.', 403, 'FORBIDDEN');
  }
  if (status === 429) {
    const retryAfter = headers?.get?.('Retry-After');
    const waitHint = retryAfter ? ` Please wait ${retryAfter} seconds and try again.` : ' Please wait a moment and try again.';
    return new ApiError(detail || `Too many requests.${waitHint}`, 429, 'RATE_LIMITED');
  }
  if (status >= 500) {
    return new ApiError('Something went wrong on our side. Please try again shortly.', status, 'SERVER_ERROR');
  }
  return new ApiError(detail || `Request failed (${status}).`, status, 'HTTP_ERROR');
}

/**
 * Perform a fetch against the VIDHI backend with timeout, cold-start notice, retries, and error mapping.
 *
 * @param {string} path - Relative API path (e.g. '/api/ask')
 * @param {Object} [options] - Standard fetch options plus:
 *   - timeoutMs {number}: per-attempt timeout (default 60000ms)
 *   - retries {number}: max retry attempts on network/502/503/504 (default 2 -> 3 total attempts)
 *   - skipAuthRedirect {boolean}: don't trigger global 401 handler (e.g. on /api/auth/login)
 *   - externalSignal {AbortSignal}: optional caller abort signal
 */
export async function apiFetch(path, options = {}) {
  const baseUrl = getApiBaseUrl();
  const url = path.startsWith('http') ? path : `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

  const {
    timeoutMs = DEFAULT_TIMEOUT_MS,
    retries = 2,
    skipAuthRedirect = false,
    externalSignal,
    headers: customHeaders = {},
    ...restOptions
  } = options;

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new ApiError('You appear to be offline.', 0, 'OFFLINE');
  }

  let markedSlow = false;
  const slowTimer = setTimeout(() => {
    markedSlow = true;
    activeSlowRequests += 1;
    if (activeSlowRequests === 1) {
      notifyColdStart(true);
    }
  }, COLD_START_NOTICE_DELAY_MS);

  try {
    let lastError = null;

    for (let attempt = 0; attempt <= retries; attempt += 1) {
      if (externalSignal?.aborted) {
        throw new ApiError('Request was cancelled.', 0, 'ABORTED');
      }

      const controller = new AbortController();
      let timedOut = false;

      const onExternalAbort = () => controller.abort();
      if (externalSignal) {
        externalSignal.addEventListener('abort', onExternalAbort, { once: true });
      }

      const timeoutId = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, timeoutMs);

      try {
        const response = await fetch(url, {
          ...restOptions,
          headers: {
            Accept: 'application/json',
            ...customHeaders,
          },
          signal: controller.signal,
        });

        clearTimeout(timeoutId);
        if (externalSignal) {
          externalSignal.removeEventListener('abort', onExternalAbort);
        }

        if (RETRYABLE_STATUSES.has(response.status) && attempt < retries) {
          await sleep(1500 * Math.pow(2, attempt));
          continue;
        }

        if (!response.ok) {
          const detail = await parseErrorDetail(response);
          if (response.status === 401 && !skipAuthRedirect) {
            authExpiredListeners.forEach((cb) => {
              try {
                cb('Your session has expired. Please sign in again.');
              } catch {
                // Ignore
              }
            });
          }
          throw buildStatusError(response.status, detail, response.headers);
        }

        return response;
      } catch (err) {
        clearTimeout(timeoutId);
        if (externalSignal) {
          externalSignal.removeEventListener('abort', onExternalAbort);
        }

        if (err instanceof ApiError) {
          throw err;
        }

        if (externalSignal?.aborted) {
          throw new ApiError('Request was cancelled.', 0, 'ABORTED');
        }

        if (timedOut || err?.name === 'AbortError') {
          lastError = new ApiError('The server took too long to respond. Please try again.', 0, 'TIMEOUT');
          if (attempt < retries) {
            await sleep(1500 * Math.pow(2, attempt));
            continue;
          }
          throw lastError;
        }

        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          throw new ApiError('You appear to be offline.', 0, 'OFFLINE');
        }

        if (isNetworkFailure(err)) {
          lastError = new ApiError('Unable to reach the server. Please try again in a moment.', 0, 'NETWORK_ERROR');
          if (attempt < retries) {
            await sleep(1500 * Math.pow(2, attempt));
            continue;
          }
          throw lastError;
        }

        throw new ApiError(err?.message || 'An unexpected error occurred.', 0, 'UNKNOWN_ERROR');
      }
    }

    throw lastError || new ApiError('Something went wrong on our side. Please try again shortly.', 500, 'SERVER_ERROR');
  } finally {
    clearTimeout(slowTimer);
    if (markedSlow) {
      activeSlowRequests = Math.max(0, activeSlowRequests - 1);
      if (activeSlowRequests === 0) {
        notifyColdStart(false);
      }
    }
  }
}

export async function apiJson(path, options = {}) {
  const response = await apiFetch(path, options);
  return response.json();
}
