/**
 * BNSS Explorer API Service
 *
 * Interacts directly with the dedicated, read-only BNSS Section Explorer endpoints:
 * - GET /api/bnss/sections?q=...
 * - GET /api/bnss/sections/{section_number}
 */

import { apiJson } from './apiClient';

export const bnssExplorerService = {
  async getSections(query = '') {
    const params = new URLSearchParams();
    if (query && query.trim()) {
      params.append('q', query.trim());
    }
    const qs = params.toString();
    return apiJson(`/api/bnss/sections${qs ? `?${qs}` : ''}`, { method: 'GET' });
  },

  async getSectionDetail(sectionNumber) {
    if (!sectionNumber) {
      throw new Error('Section number is required');
    }
    const cleanNum = encodeURIComponent(String(sectionNumber).trim());
    return apiJson(`/api/bnss/sections/${cleanNum}`, { method: 'GET' });
  },
};
