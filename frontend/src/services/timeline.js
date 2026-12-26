/**
 * Evidence Timeline Builder Frontend Service
 * 
 * Interacts with backend API endpoints:
 * - POST /api/timeline/generate (multipart/form-data)
 * - POST /api/timeline/provisions (JSON)
 */

const getPrimaryBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/$/, '');
  }
  if (typeof window !== 'undefined' && window.location && window.location.hostname) {
    return `http://${window.location.hostname}:8000`;
  }
  return (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
};

const getFallbackBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/$/, '');
  }
  const primary = getPrimaryBaseUrl();
  return primary.includes('127.0.0.1') ? 'http://localhost:8000' : 'http://127.0.0.1:8000';
};

/**
 * Generate evidence timeline from incident description, optional notes, and uploaded documents.
 * 
 * @param {Object} params
 * @param {string} [params.incidentDescription]
 * @param {string} [params.notes]
 * @param {string} [params.language]
 * @param {File[]} [params.files]
 * @returns {Promise<Object>}
 */
export async function generateTimeline({
  incidentDescription = '',
  notes = '',
  language = 'en',
  files = []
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

  const primaryUrl = `${getPrimaryBaseUrl()}/api/timeline/generate`;
  const fallbackUrl = `${getFallbackBaseUrl()}/api/timeline/generate`;

  let response;
  try {
    response = await fetch(primaryUrl, {
      method: 'POST',
      body: formData,
    });
  } catch (err) {
    try {
      response = await fetch(fallbackUrl, {
        method: 'POST',
        body: formData,
      });
    } catch (fallbackErr) {
      throw new Error(
        'Unable to connect to VIDHI backend service. Please ensure the server is active on port 8000.'
      );
    }
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData.detail || `Server returned HTTP ${response.status}`;
    throw new Error(message);
  }

  return await response.json();
}

/**
 * Retrieve potentially relevant legal provisions across BNS, BNSS, and BSA
 * based on the extracted timeline events.
 * 
 * @param {Object} params
 * @param {Array} params.events
 * @param {string} [params.context]
 * @param {string} [params.language]
 * @returns {Promise<Object>}
 */
export async function findRelevantProvisions({
  events = [],
  context = '',
  language = 'en'
}) {
  const payload = {
    events,
    context,
    language
  };

  const primaryUrl = `${getPrimaryBaseUrl()}/api/timeline/provisions`;
  const fallbackUrl = `${getFallbackBaseUrl()}/api/timeline/provisions`;

  const fetchOptions = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(payload)
  };

  let response;
  try {
    response = await fetch(primaryUrl, fetchOptions);
  } catch (err) {
    try {
      response = await fetch(fallbackUrl, fetchOptions);
    } catch (fallbackErr) {
      throw new Error(
        'Unable to connect to VIDHI backend service. Please ensure the server is active on port 8000.'
      );
    }
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData.detail || `Server returned HTTP ${response.status}`;
    throw new Error(message);
  }

  return await response.json();
}
