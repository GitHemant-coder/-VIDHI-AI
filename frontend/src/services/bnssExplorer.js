/**
 * BNSS Explorer API Service
 * 
 * Interacts directly with the dedicated, read-only BNSS Section Explorer endpoints:
 * - GET /api/bnss/sections?q=...
 * - GET /api/bnss/sections/{section_number}
 * 
 * Does NOT invoke Gemini or ChromaDB.
 */

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

export const bnssExplorerService = {
  /**
   * Fetch list of BNSS sections, optionally filtered by search query.
   * @param {string} [query] - Optional search query (section number, title, or keywords)
   * @returns {Promise<Array>} List of section summary objects
   */
  async getSections(query = '') {
    const url = new URL(`${API_BASE_URL}/api/bnss/sections`);
    if (query && query.trim()) {
      url.searchParams.append('q', query.trim());
    }

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to fetch BNSS sections (${res.status})`);
    }

    return res.json();
  },

  /**
   * Fetch complete structured record for a specific BNSS section.
   * @param {string|number} sectionNumber - BNSS section number (e.g. 35, 36, 478, 531)
   * @returns {Promise<Object>} Full structured section record
   */
  async getSectionDetail(sectionNumber) {
    if (!sectionNumber) {
      throw new Error('Section number is required');
    }
    const cleanNum = encodeURIComponent(String(sectionNumber).trim());
    const res = await fetch(`${API_BASE_URL}/api/bnss/sections/${cleanNum}`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `BNSS Section ${sectionNumber} not found`);
    }

    return res.json();
  }
};
