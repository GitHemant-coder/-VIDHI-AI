import { apiFetch } from './apiClient';
import { authService } from './auth';

function getAuthHeaders(extra = {}) {
  const token = authService.getToken();
  return token ? { ...extra, Authorization: `Bearer ${token}` } : { ...extra };
}

export const draftsAndNoticeService = {
  async previewDraft(payload) {
    const resp = await apiFetch('/api/drafts/preview', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    return resp.json();
  },

  async downloadDraftPdf(payload) {
    const resp = await apiFetch('/api/drafts/generate', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    return resp.blob();
  },

  async analyzeNotice(file, language = 'en') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('language', language || 'en');
    const resp = await apiFetch('/api/notice/analyze', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: formData,
    });
    return resp.json();
  },

  async askAboutNotice(question, extractedText, language = 'en') {
    const resp = await apiFetch('/api/notice/ask', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        question,
        extracted_text: extractedText,
        language: language || 'en',
      }),
    });
    return resp.json();
  },
};
