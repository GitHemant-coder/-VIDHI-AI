/**
 * E-FIR Assistant Frontend Service
 * 
 * Interacts with backend API endpoints for:
 * - Fact extraction, query scope classification, and legal retrieval: POST /api/efir/analyze
 * - Formal non-hallucinating FIR draft generation: POST /api/efir/draft
 * - Official filing guidance: GET /api/efir/guidance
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

const safeEFIRFetch = async (path, options = {}) => {
  const signal = (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) 
    ? AbortSignal.timeout(options.timeoutMs || 30000) 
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
      const res = await fetch(fallbackUrl, fetchOptions);
      return res;
    } catch (fallbackErr) {
      throw primaryErr;
    }
  }
};

export const efirService = {
  /**
   * Send incident facts for extraction, scope classification, and statutory provision retrieval.
   * @param {Object} inputData - Incident facts provided by user
   * @returns {Promise<Object>} EFIRAnalysisResult
   */
  async analyzeIncident(inputData) {
    const res = await safeEFIRFetch('/api/efir/analyze', {
      method: 'POST',
      body: JSON.stringify(inputData),
      timeoutMs: 30000
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to analyze incident facts (${res.status})`);
    }

    return res.json();
  },

  /**
   * Generate formal FIR draft from user inputs, extracted facts, and selected legal provision.
   * @param {Object} draftRequest - EFIRDraftRequest
   * @returns {Promise<Object>} EFIRDraftResponse
   */
  async generateDraft(draftRequest) {
    const res = await safeEFIRFetch('/api/efir/draft', {
      method: 'POST',
      body: JSON.stringify(draftRequest),
      timeoutMs: 45000
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to generate FIR draft (${res.status})`);
    }

    return res.json();
  },

  /**
   * Fetch official filing guidance under BNSS Section 173.
   * @returns {Promise<Array>} List of filing steps
   */
  async getGuidance() {
    const res = await safeEFIRFetch('/api/efir/guidance', {
      method: 'GET',
      timeoutMs: 15000
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to fetch filing guidance (${res.status})`);
    }

    return res.json();
  }
};
