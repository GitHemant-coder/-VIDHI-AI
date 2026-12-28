/**
 * Criminal Case Analyzer Frontend Service
 *
 * Interacts with backend API endpoint:
 * POST /api/analyze-case
 */

import { apiJson } from './apiClient';

/**
 * Analyzes a natural-language criminal incident across BNS, BNSS, and BSA.
 * @param {string} scenario - User-described criminal incident facts
 * @param {string} language - Target language: 'en', 'hi', or 'mr'
 * @returns {Promise<Object>} Structured three-law analysis result
 */
export async function analyzeCriminalCase(scenario, language = 'en') {
  return apiJson('/api/analyze-case', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      scenario,
      language,
    }),
  });
}
