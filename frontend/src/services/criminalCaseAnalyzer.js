/**
 * Criminal Case Analyzer Frontend Service
 * 
 * Interacts with backend API endpoint:
 * POST /api/analyze-case
 */

const getPrimaryBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/$/, '');
  }
  if (typeof window !== 'undefined' && window.location && window.location.hostname) {
    return `http://${window.location.hostname}:8000`;
  }
  return (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
};

const getFallbackBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/$/, '');
  }
  const primary = getPrimaryBaseUrl();
  return primary.includes('127.0.0.1') ? 'http://localhost:8000' : 'http://127.0.0.1:8000';
};

const safeFetch = async (path, options = {}) => {
  const signal = (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) 
    ? AbortSignal.timeout(options.timeoutMs || 35000) 
    : undefined;

  const fetchOptions = {
    headers: { 
      'Accept': 'application/json',
      'Content-Type': 'application/json' 
    },
    signal,
    ...options,
  };

  const primaryUrl = `${getPrimaryBaseUrl()}${path}`;
  try {
    const res = await fetch(primaryUrl, fetchOptions);
    return res;
  } catch (primaryErr) {
    const fallbackUrl = `${getFallbackBaseUrl()}${path}`;
    try {
      const fallbackRes = await fetch(fallbackUrl, fetchOptions);
      return fallbackRes;
    } catch (fallbackErr) {
      throw new Error(`Unable to connect to VIDHI backend service at ${primaryUrl} or ${fallbackUrl}.`);
    }
  }
};

/**
 * Analyzes a natural-language criminal incident across BNS, BNSS, and BSA.
 * @param {string} scenario - User-described criminal incident facts
 * @param {string} language - Target language: 'en', 'hi', or 'mr'
 * @returns {Promise<Object>} Structured three-law analysis result
 */
export async function analyzeCriminalCase(scenario, language = 'en') {
  const response = await safeFetch('/api/analyze-case', {
    method: 'POST',
    body: JSON.stringify({
      scenario,
      language
    })
  });

  if (!response.ok) {
    let errDetail = 'Failed to analyze criminal case.';
    try {
      const errJson = await response.json();
      errDetail = errJson.detail || errDetail;
    } catch (_) {}
    throw new Error(errDetail);
  }

  return response.json();
}
