import { apiFetch, apiJson, onUnauthorized } from './apiClient';

const TOKEN_KEY = 'vidhi_auth_token';

// Listeners for session expiration / auth state changes
const sessionExpiredListeners = new Set();

export const authService = {
  /**
   * Subscribe to session expiration events (e.g. 401 responses).
   * Returns an unsubscribe function.
   */
  onSessionExpired(callback) {
    sessionExpiredListeners.add(callback);
    return () => sessionExpiredListeners.delete(callback);
  },

  /**
   * Trigger session expiration across the application.
   */
  handleSessionExpired(reason = 'Your session has expired. Please sign in again.') {
    this.removeToken();
    sessionExpiredListeners.forEach((cb) => {
      try {
        cb(reason);
      } catch (e) {
        console.error('Session expired listener error:', e);
      }
    });
  },

  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },

  setToken(token) {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  },

  removeToken() {
    localStorage.removeItem(TOKEN_KEY);
  },

  /**
   * Restores user profile on page refresh / load.
   * If token is invalid or expired, clears token and notifies listeners.
   */
  async getCurrentUser() {
    const token = this.getToken();
    if (!token) return null;

    try {
      return await apiJson('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        this.handleSessionExpired('Your session has expired. Please sign in again.');
      } else {
        console.warn('Auth check failed:', err?.message || err);
      }
      return null;
    }
  },

  async getGoogleAuthUrl() {
    return apiJson('/api/auth/google/url', { skipAuthRedirect: true });
  },

  async exchangeGoogleCode(code, state) {
    const data = await apiJson('/api/auth/google/callback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code, state: state || '' }),
      skipAuthRedirect: true,
    });

    if (data.token) {
      this.setToken(data.token);
    }
    return data.user;
  },

  async loginWithGoogleToken(idToken) {
    const data = await apiJson('/api/auth/google/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id_token: idToken }),
      skipAuthRedirect: true,
    });

    if (data.token) {
      this.setToken(data.token);
    }
    return data.user;
  },

  async login(email, password) {
    const data = await apiJson('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: email.trim(), password }),
      skipAuthRedirect: true,
    });

    if (data.token) {
      this.setToken(data.token);
    }
    return data.user;
  },

  async register(email, name, password) {
    const data = await apiJson('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: email.trim(), name: name.trim(), password }),
      skipAuthRedirect: true,
    });

    if (data.token) {
      this.setToken(data.token);
    }
    return data.user;
  },

  async logout() {
    this.removeToken();
    try {
      await apiFetch('/api/auth/logout', { method: 'POST', retries: 0, skipAuthRedirect: true });
    } catch {
      // Ignore network errors on logout
    }
  },

  // ================================================================
  // Authenticated Helper
  // ================================================================

  async authFetch(path, options = {}) {
    const token = this.getToken();
    if (!token) {
      this.handleSessionExpired('Please sign in to continue.');
      throw new Error('Please sign in to perform this action.');
    }

    const headers = {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    };

    return apiFetch(path, { ...options, headers });
  },

  // ================================================================
  // History API
  // ================================================================

  async getHistory() {
    try {
      const resp = await this.authFetch('/api/history');
      return await resp.json();
    } catch (e) {
      console.warn('Failed to fetch chat history:', e);
      return [];
    }
  },

  async clearHistory() {
    await this.authFetch('/api/history', {
      method: 'DELETE',
    });
  },

  async deleteHistoryItem(historyId) {
    const resp = await this.authFetch(`/api/history/${historyId}`, {
      method: 'DELETE',
    });
    return resp.json();
  },

  // ================================================================
  // Bookmarks API
  // ================================================================

  async getBookmarks() {
    try {
      const resp = await this.authFetch('/api/bookmarks');
      return await resp.json();
    } catch (e) {
      console.warn('Failed to fetch bookmarks:', e);
      return [];
    }
  },

  async addBookmark(data) {
    const resp = await this.authFetch('/api/bookmarks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return resp.json();
  },

  async removeBookmark(bookmarkId) {
    const resp = await this.authFetch(`/api/bookmarks/${bookmarkId}`, {
      method: 'DELETE',
    });
    return resp.json();
  },

  // ================================================================
  // Document Upload & Analysis API
  // ================================================================

  async analyzeDocument(file) {
    const formData = new FormData();
    formData.append('file', file);

    const resp = await this.authFetch('/api/documents/analyze', {
      method: 'POST',
      body: formData,
    });
    return resp.json();
  },
};

onUnauthorized((reason) => {
  authService.handleSessionExpired(reason);
});
