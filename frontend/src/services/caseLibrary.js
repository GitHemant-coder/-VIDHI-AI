/**
 * Criminal Case Library API Service
 * 
 * Interacts directly with local-first FastAPI Criminal Case Library endpoints:
 * - GET /api/cases
 * - GET /api/cases/{case_id}
 * - GET /api/cases/categories
 * - GET /api/cases/search?q=...
 * - GET /api/cases/category/{category}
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

const safeFetch = async (pathAndQuery, options = {}) => {
  const signal = (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) 
    ? AbortSignal.timeout(15000) 
    : undefined;

  const fetchOptions = {
    method: 'GET',
    headers: { 'Accept': 'application/json' },
    signal,
    ...options,
  };

  const primaryUrl = `${getPrimaryBaseUrl()}${pathAndQuery}`;
  try {
    const res = await fetch(primaryUrl, fetchOptions);
    return res;
  } catch (primaryErr) {
    // Attempt fallback host if network error / origin issue occurred
    const fallbackUrl = `${getFallbackBaseUrl()}${pathAndQuery}`;
    try {
      const fallbackRes = await fetch(fallbackUrl, fetchOptions);
      return fallbackRes;
    } catch (fallbackErr) {
      throw new Error(
        `Unable to connect to VIDHI backend at ${primaryUrl}. Please ensure the Python backend server is running.`
      );
    }
  }
};

export const caseLibraryService = {
  /**
   * Fetch cases matching optional filters (category, year, court, search query).
   * @param {Object} [filters]
   * @param {string} [filters.category]
   * @param {number|string} [filters.year]
   * @param {string} [filters.court]
   * @param {string} [filters.query]
   * @returns {Promise<Array>} List of case objects
   */
  async getCases(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.category && filters.category.trim() && filters.category !== 'All') {
      params.append('category', filters.category.trim());
    }
    if (filters.year) {
      params.append('year', String(filters.year));
    }
    if (filters.court && filters.court.trim()) {
      params.append('court', filters.court.trim());
    }
    if (filters.query && filters.query.trim()) {
      params.append('q', filters.query.trim());
    }

    const queryString = params.toString();
    const path = `/api/cases${queryString ? `?${queryString}` : ''}`;

    const res = await safeFetch(path);

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to fetch cases (${res.status})`);
    }

    return res.json();
  },

  /**
   * Fetch complete record for a specific case.
   * @param {string} caseId
   * @returns {Promise<Object>} Case detail object
   */
  async getCaseDetail(caseId) {
    if (!caseId) {
      throw new Error('Case ID is required');
    }
    const cleanId = encodeURIComponent(String(caseId).trim());
    const res = await safeFetch(`/api/cases/${cleanId}`);

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Case '${caseId}' not found`);
    }

    return res.json();
  },

  /**
   * Fetch distinct case categories.
   * @returns {Promise<Array<string>>}
   */
  async getCategories() {
    const res = await safeFetch('/api/cases/categories');

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to fetch case categories`);
    }

    return res.json();
  },

  /**
   * Search cases deterministically by keyword query.
   * @param {string} query
   * @returns {Promise<Array>}
   */
  async searchCases(query) {
    if (!query || !query.trim()) {
      return this.getCases();
    }
    const params = new URLSearchParams();
    params.append('q', query.trim());

    const res = await safeFetch(`/api/cases/search?${params.toString()}`);

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Search failed`);
    }

    return res.json();
  },

  /**
   * Get direct PDF download/view URL for a specific case.
   * @param {string} caseId
   * @returns {string} Safe API URL for the judgment PDF
   */
  getCasePdfUrl(caseId) {
    if (!caseId) return '';
    const cleanId = encodeURIComponent(String(caseId).trim());
    return `${getPrimaryBaseUrl()}/api/cases/${cleanId}/pdf`;
  }
};
