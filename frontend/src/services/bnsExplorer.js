/**
 * BNS Explorer API Service
 *
 * Interacts directly with the dedicated, read-only BNS Section Explorer endpoints:
 * - GET /api/bns/sections?q=...
 * - GET /api/bns/sections/{section_number}
 * - GET /api/bns/compare?section1=...&section2=...
 */

import { apiJson } from './apiClient';

export const bnsExplorerService = {
  async getSections(query = '') {
    const params = new URLSearchParams();
    if (query && query.trim()) {
      params.append('q', query.trim());
    }
    const qs = params.toString();
    return apiJson(`/api/bns/sections${qs ? `?${qs}` : ''}`, { method: 'GET' });
  },

  async getSectionDetail(sectionNumber) {
    if (!sectionNumber) {
      throw new Error('Section number is required');
    }
    const cleanNum = encodeURIComponent(String(sectionNumber).trim());
    return apiJson(`/api/bns/sections/${cleanNum}`, { method: 'GET' });
  },

  async compareSections(section1, section2) {
    if (!section1 || !String(section1).trim()) {
      throw new Error('Please enter Section A number or offence');
    }
    if (!section2 || !String(section2).trim()) {
      throw new Error('Please enter Section B number or offence');
    }

    const params = new URLSearchParams({
      section1: String(section1).trim(),
      section2: String(section2).trim(),
    });
    return apiJson(`/api/bns/compare?${params.toString()}`, { method: 'GET' });
  },
};
