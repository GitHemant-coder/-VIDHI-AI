/**
 * BSA Explorer API Service
 *
 * Interacts directly with the dedicated, read-only BSA Section Explorer endpoints:
 * - GET /api/bsa/sections?q=...
 * - GET /api/bsa/sections/{section_number}
 */

import { apiJson } from './apiClient';

export const bsaExplorerService = {
  async getSections(query = '') {
    const params = new URLSearchParams();
    if (query && query.trim()) {
      params.append('q', query.trim());
    }
    const qs = params.toString();
    return apiJson(`/api/bsa/sections${qs ? `?${qs}` : ''}`, { method: 'GET' });
  },

  async getSectionDetail(sectionNumber) {
    if (!sectionNumber) {
      throw new Error('Section number is required');
    }
    const cleanNum = encodeURIComponent(String(sectionNumber).trim());
    return apiJson(`/api/bsa/sections/${cleanNum}`, { method: 'GET' });
  },
};
