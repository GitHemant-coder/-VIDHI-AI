/**
 * BNS Explorer API Service
 * 
 * Interacts directly with the dedicated, read-only BNS Section Explorer endpoints:
 * - GET /api/bns/sections?q=...
 * - GET /api/bns/sections/{section_number}
 * 
 * Does NOT invoke Gemini or ChromaDB.
 */

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

export const bnsExplorerService = {
  /**
   * Fetch list of BNS sections, optionally filtered by search query.
   * @param {string} [query] - Optional search query (section number or offence title)
   * @returns {Promise<Array>} List of section summary objects
   */
  async getSections(query = '') {
    const url = new URL(`${API_BASE_URL}/api/bns/sections`);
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
      throw new Error(err.detail || `Failed to fetch sections (${res.status})`);
    }

    return res.json();
  },

  /**
   * Fetch complete structured record for a specific BNS section.
   * @param {string|number} sectionNumber - BNS section number (e.g. 1, 103, 303)
   * @returns {Promise<Object>} Full structured section record
   */
  async getSectionDetail(sectionNumber) {
    if (!sectionNumber) {
      throw new Error('Section number is required');
    }
    const cleanNum = encodeURIComponent(String(sectionNumber).trim());
    const res = await fetch(`${API_BASE_URL}/api/bns/sections/${cleanNum}`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Section ${sectionNumber} not found`);
    }

    return res.json();
  },

  /**
   * Compare two BNS sections side-by-side.
   * @param {string|number} section1 - First BNS section number (e.g. 103)
   * @param {string|number} section2 - Second BNS section number (e.g. 105)
   * @returns {Promise<{section1: Object, section2: Object}>} Complete structured records
   */
  async compareSections(section1, section2) {
    if (!section1 || !String(section1).trim()) {
      throw new Error('Please enter Section A number or offence');
    }
    if (!section2 || !String(section2).trim()) {
      throw new Error('Please enter Section B number or offence');
    }

    const url = new URL(`${API_BASE_URL}/api/bns/compare`);
    url.searchParams.append('section1', String(section1).trim());
    url.searchParams.append('section2', String(section2).trim());

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Comparison request failed (${res.status})`);
    }

    return res.json();
  }
};

