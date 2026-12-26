const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const TOKEN_KEY = 'vidhi_auth_token';
const STANDARDIZED_REDIRECT_URI = import.meta.env.VITE_GOOGLE_REDIRECT_URI || "http://localhost:5174";

export const getGoogleRedirectUri = () => {
  return STANDARDIZED_REDIRECT_URI.replace(/\/+$/, '');
};

// Listeners for session expiration / auth state changes
const sessionExpiredListeners = new Set();

const isNetworkError = (err) => {
  const msg = (err?.message || '').toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('network error') ||
    msg.includes('load failed') ||
    msg.includes('networkrequestfailed') ||
    msg.includes('connection refused')
  );
};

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
  handleSessionExpired(reason = "Your session has expired. Please sign in again.") {
    this.removeToken();
    sessionExpiredListeners.forEach((cb) => {
      try {
        cb(reason);
      } catch (e) {
        console.error("Session expired listener error:", e);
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
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          this.handleSessionExpired("Your session has expired. Please sign in again.");
        }
        return null;
      }

      return await response.json();
    } catch (err) {
      console.warn("Auth check failed (backend might be offline):", err);
      return null;
    }
  },

  async getGoogleAuthUrl(customRedirect = null) {
    const redirectUri = (customRedirect || getGoogleRedirectUri()).replace(/\/+$/, '');
    try {
      console.log(`[VIDHI Auth] Fetching Google OAuth URL for redirect_uri: ${redirectUri}`);
      const response = await fetch(
        `${API_BASE_URL}/api/auth/google/url?redirect_uri=${encodeURIComponent(redirectUri)}`
      );
      if (!response.ok) {
        throw new Error("Failed to get Google OAuth URL");
      }
      return await response.json();
    } catch (err) {
      if (isNetworkError(err)) {
        throw new Error("Cannot connect to VIDHI backend. Please ensure the server is running.");
      }
      throw err;
    }
  },

  async exchangeGoogleCode(code, customRedirect = null) {
    const redirectUri = (customRedirect || getGoogleRedirectUri()).replace(/\/+$/, '');
    try {
      console.log(`[VIDHI Auth] Exchanging Google OAuth code with redirect_uri: ${redirectUri}`);
      const response = await fetch(`${API_BASE_URL}/api/auth/google/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          code,
          redirect_uri: redirectUri
        })
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.detail || "Google authentication failed. Please try again.");
      }

      const data = await response.json();
      if (data.token) {
        this.setToken(data.token);
      }
      return data.user;
    } catch (err) {
      if (isNetworkError(err)) {
        throw new Error("Cannot connect to VIDHI backend. Please check your network.");
      }
      throw err;
    }
  },

  async loginWithGoogleToken(idToken) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/google/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id_token: idToken })
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.detail || "Google Sign-In verification failed.");
      }

      const data = await response.json();
      if (data.token) {
        this.setToken(data.token);
      }
      return data.user;
    } catch (err) {
      if (isNetworkError(err)) {
        throw new Error("Cannot connect to VIDHI backend. Please check your network.");
      }
      throw err;
    }
  },

  async login(email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: email.trim(), password })
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.detail || "Invalid email or password. Please try again.");
      }

      const data = await response.json();
      if (data.token) {
        this.setToken(data.token);
      }
      return data.user;
    } catch (err) {
      if (isNetworkError(err)) {
        throw new Error("Cannot connect to VIDHI backend. Please ensure the server is running.");
      }
      throw err;
    }
  },

  async register(email, name, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: email.trim(), name: name.trim(), password })
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.detail || "Registration failed. Please check your information.");
      }

      const data = await response.json();
      if (data.token) {
        this.setToken(data.token);
      }
      return data.user;
    } catch (err) {
      if (isNetworkError(err)) {
        throw new Error("Cannot connect to VIDHI backend. Please ensure the server is running.");
      }
      throw err;
    }
  },

  async logout() {
    this.removeToken();
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, { method: 'POST' });
    } catch (e) {
      // Ignore network errors on logout
    }
  },

  // ================================================================
  // Authenticated Helper
  // ================================================================

  async authFetch(url, options = {}) {
    const token = this.getToken();
    if (!token) {
      this.handleSessionExpired("Please sign in to continue.");
      throw new Error("Please sign in to perform this action.");
    }

    const headers = {
      ...(options.headers || {}),
      'Authorization': `Bearer ${token}`
    };

    let resp;
    try {
      resp = await fetch(url, { ...options, headers });
    } catch (err) {
      if (isNetworkError(err)) {
        throw new Error("Cannot connect to VIDHI backend. Please ensure the server is running.");
      }
      throw err;
    }

    if (resp.status === 401 || resp.status === 403) {
      this.handleSessionExpired("Your session has expired. Please sign in again.");
      const errData = await resp.json().catch(() => ({}));
      throw new Error(errData.detail || "Your session has expired. Please sign in again.");
    }

    return resp;
  },

  // ================================================================
  // History API
  // ================================================================

  async getHistory() {
    try {
      const resp = await this.authFetch(`${API_BASE_URL}/api/history`);
      if (!resp.ok) return [];
      return await resp.json();
    } catch (e) {
      console.warn("Failed to fetch chat history:", e);
      return [];
    }
  },

  async clearHistory() {
    try {
      await this.authFetch(`${API_BASE_URL}/api/history`, {
        method: 'DELETE'
      });
    } catch (e) {
      console.warn("Failed to clear chat history:", e);
      throw e;
    }
  },

  async deleteHistoryItem(historyId) {
    const resp = await this.authFetch(`${API_BASE_URL}/api/history/${historyId}`, {
      method: 'DELETE'
    });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.detail || "Failed to delete history item.");
    }
    return await resp.json();
  },

  // ================================================================
  // Bookmarks API
  // ================================================================

  async getBookmarks() {
    try {
      const resp = await this.authFetch(`${API_BASE_URL}/api/bookmarks`);
      if (!resp.ok) return [];
      return await resp.json();
    } catch (e) {
      console.warn("Failed to fetch bookmarks:", e);
      return [];
    }
  },

  async addBookmark(data) {
    const resp = await this.authFetch(`${API_BASE_URL}/api/bookmarks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.detail || "Failed to save bookmark.");
    }
    return await resp.json();
  },

  async removeBookmark(bookmarkId) {
    const resp = await this.authFetch(`${API_BASE_URL}/api/bookmarks/${bookmarkId}`, {
      method: 'DELETE'
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.detail || "Failed to remove bookmark.");
    }
    return await resp.json();
  },

  // ================================================================
  // Document Upload & Analysis API
  // ================================================================

  async analyzeDocument(file) {
    const formData = new FormData();
    formData.append('file', file);

    const resp = await this.authFetch(`${API_BASE_URL}/api/documents/analyze`, {
      method: 'POST',
      body: formData
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.detail || "Document analysis failed.");
    }
    return await resp.json();
  }
};
