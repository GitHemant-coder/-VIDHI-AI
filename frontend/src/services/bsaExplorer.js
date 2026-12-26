/**
 * BSA Explorer API Service
 * 
 * Interacts directly with the dedicated, read-only BSA Section Explorer endpoints:
 * - GET /api/bsa/sections?q=...
 * - GET /api/bsa/sections/{section_number}
 * 
 * Does NOT invoke Gemini or ChromaDB.
 */

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

export const bsaExplorerService = {
  /**
   * Fetch list of BSA sections, optionally filtered by search query.
   * @param {string} [query] - Optional search query (section number, title, or keywords)
   * @returns {Promise<Array>} List of section summary objects
   */
  async getSections(query = '') {
    const url = new URL(`${API_BASE_URL}/api/bsa/sections`);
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
      throw new Error(err.detail || `Failed to fetch BSA sections (${res.status})`);
    }

    return res.json();
  },

  /**
   * Fetch complete structured record for a specific BSA section.
   * @param {string|number} sectionNumber - BSA section number (e.g. 1, 2, 23, 26, 63, 170)
   * @returns {Promise<Object>} Full structured section record
   */
  async getSectionDetail(sectionNumber) {
    if (!sectionNumber) {
      throw new Error('Section number is required');
    }
    const cleanNum = encodeURIComponent(String(sectionNumber).trim());
    const res = await fetch(`${API_BASE_URL}/api/bsa/sections/${cleanNum}`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `BSA Section ${sectionNumber} not found`);
    }

    return res.json();
  }
};
