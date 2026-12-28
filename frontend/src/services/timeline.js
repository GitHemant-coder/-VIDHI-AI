/**
 * Evidence Timeline Builder Frontend Service
 *
 * Interacts with backend API endpoints:
 * - POST /api/timeline/generate (multipart/form-data)
 * - POST /api/timeline/provisions (JSON)
 */

import { apiJson } from './apiClient';

export async function generateTimeline({
  incidentDescription = '',
  notes = '',
  language = 'en',
  files = [],
}) {
  const formData = new FormData();
  if (incidentDescription) {
    formData.append('incident_description', incidentDescription);
  }
  if (notes) {
    formData.append('notes', notes);
  }
  formData.append('language', language);

  if (files && files.length > 0) {
    for (const file of files) {
      formData.append('files', file);
    }
  }

  return apiJson('/api/timeline/generate', {
    method: 'POST',
    body: formData,
  });
}

export async function findRelevantProvisions({
  events = [],
  context = '',
  language = 'en',
}) {
  return apiJson('/api/timeline/provisions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      events,
      context,
      language,
    }),
  });
}
