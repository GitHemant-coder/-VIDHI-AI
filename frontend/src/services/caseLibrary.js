/**
 * Criminal Case Library API Service
 *
 * Interacts directly with FastAPI Criminal Case Library endpoints:
 * - GET /api/cases
 * - GET /api/cases/{case_id}
 * - GET /api/cases/categories
 * - GET /api/cases/search?q=...
 * - GET /api/cases/{case_id}/pdf
 */

import { apiJson, getApiBaseUrl } from './apiClient';

export const caseLibraryService = {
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
    return apiJson(`/api/cases${queryString ? `?${queryString}` : ''}`, { method: 'GET' });
  },

  async getCaseDetail(caseId) {
    if (!caseId) {
      throw new Error('Case ID is required');
    }
    const cleanId = encodeURIComponent(String(caseId).trim());
    return apiJson(`/api/cases/${cleanId}`, { method: 'GET' });
  },

  async getCategories() {
    return apiJson('/api/cases/categories', { method: 'GET' });
  },

  async searchCases(query) {
    if (!query || !query.trim()) {
      return this.getCases();
    }
    const params = new URLSearchParams();
    params.append('q', query.trim());
    return apiJson(`/api/cases/search?${params.toString()}`, { method: 'GET' });
  },

  getCasePdfUrl(caseId) {
    if (!caseId) return '';
    const cleanId = encodeURIComponent(String(caseId).trim());
    return `${getApiBaseUrl()}/api/cases/${cleanId}/pdf`;
  },
};
