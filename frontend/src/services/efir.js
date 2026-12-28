/**
 * E-FIR Assistant Frontend Service
 *
 * Interacts with backend API endpoints for:
 * - Fact extraction, query scope classification, and legal retrieval: POST /api/efir/analyze
 * - Formal non-hallucinating FIR draft generation: POST /api/efir/draft
 * - Official filing guidance: GET /api/efir/guidance
 */

import { apiJson } from './apiClient';

export const efirService = {
  async analyzeIncident(inputData) {
    return apiJson('/api/efir/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(inputData),
    });
  },

  async generateDraft(draftRequest) {
    return apiJson('/api/efir/draft', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(draftRequest),
    });
  },

  async getGuidance() {
    return apiJson('/api/efir/guidance', {
      method: 'GET',
    });
  },
};
