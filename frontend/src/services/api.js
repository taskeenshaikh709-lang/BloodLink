
/**
 * BloodLink API Service Layer
 * Connects React frontend to Flask REST API.
 * Production API: https://bloodlink-api-wllc.onrender.com/api/v1
 */

// --------------------------------------------------
// 1. API BASE URL CONFIGURATION
// --------------------------------------------------

const DEFAULT_PRODUCTION_API_URL =
  'https://bloodlink-api-wllc.onrender.com/api/v1';

const DEFAULT_DEVELOPMENT_API_URL =
  'http://127.0.0.1:5000/api/v1';

const RAW_API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  '';

/**
 * Normalize the API URL.
 * Automatically adds /api/v1 if it is missing.
 */
function normalizeApiBaseUrl(value) {
  const trimmedValue = (value || '').trim().replace(/\/+$/, '');

  if (!trimmedValue) {
    return import.meta.env.PROD
      ? DEFAULT_PRODUCTION_API_URL
      : DEFAULT_DEVELOPMENT_API_URL;
  }

  try {
    const url = new URL(trimmedValue);

    const pathname = url.pathname.replace(/\/+$/, '');

    if (!pathname) {
      url.pathname = '/api/v1';
    } else if (
      pathname !== '/api/v1' &&
      !pathname.endsWith('/api/v1')
    ) {
      url.pathname = `${pathname}/api/v1`;
    }

    return url.toString().replace(/\/+$/, '');
  } catch {
    console.error('Invalid BloodLink API URL:', trimmedValue);

    return import.meta.env.PROD
      ? DEFAULT_PRODUCTION_API_URL
      : DEFAULT_DEVELOPMENT_API_URL;
  }
}

const API_BASE_URL = normalizeApiBaseUrl(RAW_API_BASE_URL);

// --------------------------------------------------
// 2. BACKEND API ENABLE/DISABLE CONFIGURATION
// --------------------------------------------------

export const USE_BACKEND_API =
  import.meta.env.VITE_USE_BACKEND_API === 'true' ||
  (
    import.meta.env.PROD &&
    import.meta.env.VITE_USE_BACKEND_API !== 'false'
  );

console.info('BloodLink API Configuration:', {
  apiBaseUrl: API_BASE_URL,
  backendEnabled: USE_BACKEND_API,
  environment: import.meta.env.MODE,
});

const REQUEST_TIMEOUT_MS = 25000;

// --------------------------------------------------
// 3. API ERROR HANDLING
// --------------------------------------------------

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

// --------------------------------------------------
// 4. COMMON API REQUEST FUNCTION
// --------------------------------------------------

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('bl_auth_token');

  const controller = new AbortController();

  const timeoutId = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS
  );

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  try {
    const response = await fetch(
      `${API_BASE_URL}${endpoint}`,
      {
        ...options,
        headers,
        signal: options.signal || controller.signal,
      }
    );

    let data = null;

    const contentType = response.headers.get('content-type');

    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      if (response.status === 401 && token) {
        localStorage.removeItem('bl_auth_token');

        window.dispatchEvent(
          new CustomEvent('bloodlink:auth-expired')
        );
      }

      const errorMessage =
        (
          data &&
          typeof data === 'object' &&
          (data.error || data.message)
        ) ||
        (
          response.status >= 500
            ? 'Server is temporarily unavailable. Please try again.'
            : `HTTP Request Failed (${response.status}: ${response.statusText})`
        );

      throw new ApiError(
        errorMessage,
        response.status,
        data
      );
    }

    return data;

  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }

    if (err?.name === 'AbortError') {
      throw new ApiError(
        'Request timed out. The backend may be waking up. Please retry.',
        408,
        null
      );
    }

    console.error('BloodLink API request failed:', {
      url: `${API_BASE_URL}${endpoint}`,
      error: err,
    });

    throw new ApiError(
      `Unable to reach the BloodLink API (${API_BASE_URL}). Please verify your connection or try again shortly.`,
      0,
      null
    );

  } finally {
    clearTimeout(timeoutId);
  }
}

// --------------------------------------------------
// 5. AUTHENTICATION API
// --------------------------------------------------

export const authApi = {
  async login(email, password) {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (data.token) {
      localStorage.setItem('bl_auth_token', data.token);
    }

    return data;
  },

  async demoSwitch(role) {
    const data = await request('/auth/demo-switch', {
      method: 'POST',
      body: JSON.stringify({ role }),
    });

    if (data.token) {
      localStorage.setItem('bl_auth_token', data.token);
    }

    return data;
  },

  async register(userData) {
    const data = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    if (data.token) {
      localStorage.setItem('bl_auth_token', data.token);
    }

    return data;
  },

  async getMe() {
    return request('/auth/me', {
      method: 'GET',
    });
  },

  async logout() {
    try {
      await request('/auth/logout', {
        method: 'POST',
      });
    } finally {
      localStorage.removeItem('bl_auth_token');
    }
  },
};

// --------------------------------------------------
// 6. PROFILE API
// --------------------------------------------------

export const profileApi = {
  async update(payload) {
    return request('/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};

// --------------------------------------------------
// 7. BLOOD REQUESTS API
// --------------------------------------------------

export const requestsApi = {
  async getAll(params = {}) {
    const query = new URLSearchParams(params).toString();

    return request(
      `/requests${query ? `?${query}` : ''}`,
      { method: 'GET' }
    );
  },

  async getById(requestId) {
    return request(`/requests/${requestId}`, {
      method: 'GET',
    });
  },

  async create(payload) {
    return request('/requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateStatus(requestId, status, reason = '') {
    return request(`/requests/${requestId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, reason }),
    });
  },

  async cancel(requestId, reason = '') {
    return request(`/requests/${requestId}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  async respondToRequest(
    requestId,
    { status, available_units_reported, response_note }
  ) {
    return request(`/requests/${requestId}/responses`, {
      method: 'POST',
      body: JSON.stringify({
        status,
        available_units_reported,
        response_note,
      }),
    });
  },

  async selectBankForFollowUp(requestId, bankId) {
    return request(`/requests/${requestId}/select-bank`, {
      method: 'POST',
      body: JSON.stringify({ bank_id: bankId }),
    });
  },
};

// --------------------------------------------------
// 8. MESSAGES API
// --------------------------------------------------

export const messagesApi = {
  async getByRequest(requestId) {
    return request(`/requests/${requestId}/messages`, {
      method: 'GET',
    });
  },

  async send(requestId, message) {
    return request(`/requests/${requestId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  },
};

// --------------------------------------------------
// 9. INVENTORY API
// --------------------------------------------------

export const inventoryApi = {
  async getAll() {
    return request('/inventory', {
      method: 'GET',
    });
  },

  async updateItem(payload) {
    return request('/inventory/update', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

// --------------------------------------------------
// 10. INSTITUTION DIRECTORY API
// --------------------------------------------------

export const directoryApi = {
  async getInstitutions(params = {}) {
    const query = new URLSearchParams(params).toString();

    return request(
      `/institutions${query ? `?${query}` : ''}`,
      { method: 'GET' }
    );
  },
};

// --------------------------------------------------
// 11. NOTIFICATIONS API
// --------------------------------------------------

export const notificationsApi = {
  async getAll() {
    return request('/notifications', {
      method: 'GET',
    });
  },

  async markRead(notifId) {
    return request(`/notifications/${notifId}/read`, {
      method: 'PATCH',
    });
  },

  async markAllRead() {
    return request('/notifications/read-all', {
      method: 'POST',
    });
  },
};

// --------------------------------------------------
// 12. ADMIN API
// --------------------------------------------------

export const adminApi = {
  async getOverview() {
    return request('/admin/overview', {
      method: 'GET',
    });
  },

  async verifyInstitution(instId, status) {
    return request(`/admin/institutions/${instId}/verify`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
  },

  async setStaleThreshold(hours) {
    return request('/admin/config/stale-threshold', {
      method: 'POST',
      body: JSON.stringify({ hours }),
    });
  },
};

// --------------------------------------------------
// 13. HEALTH CHECK API
// --------------------------------------------------

export const healthApi = {
  async check() {
    return request('/health', {
      method: 'GET',
    });
  },
};
