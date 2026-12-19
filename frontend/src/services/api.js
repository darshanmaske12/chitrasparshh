const DEFAULT_BASE_URL = '/api';

export function getApiBaseUrl() {
  const envUrl = import.meta.env.VITE_API_URL || DEFAULT_BASE_URL;
  return String(envUrl).replace(/\/+$/, '');
}

export function isSampleFallbackEnabled() {
  return String(import.meta.env.VITE_ENABLE_SAMPLE_FALLBACK ?? 'true').toLowerCase() !== 'false';
}

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR', fieldErrors = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

async function request(
  endpoint,
  { method = 'GET', body = null, headers = {}, timeoutMs = 12000, isFormData = false } = {}
) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const url = `${getApiBaseUrl()}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  try {
    const fetchOptions = {
      method,
      credentials: 'include',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...headers,
      },
    };

    if (body !== null) {
      if (isFormData) {
        fetchOptions.body = body;
      } else {
        fetchOptions.headers['Content-Type'] = 'application/json';
        fetchOptions.body = JSON.stringify(body);
      }
    }

    const response = await fetch(url, fetchOptions);
    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await response.json() : null;

    if (!response.ok) {
      const message =
        (data && (data.error || data.message)) ||
        `Request failed with status ${response.status}.`;
      throw new ApiError(message, {
        status: response.status,
        code: (data && data.code) || `HTTP_${response.status}`,
        fieldErrors: (data && data.data && data.data.errors) || null,
      });
    }

    return data;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err && err.name === 'AbortError') {
      throw new ApiError(
        'The studio booking server took too long to respond. Please check your connection or reach out on WhatsApp.',
        { code: 'TIMEOUT' }
      );
    }
    throw new ApiError(
      'Unable to connect to the studio backend server right now. Your request has NOT been saved.',
      { code: 'UNREACHABLE' }
    );
  } finally {
    clearTimeout(timeout);
  }
}

// ---- Public API ----

export async function fetchSiteSettings() {
  return request('/settings', { timeoutMs: 6000 });
}

export async function fetchPackages() {
  return request('/packages', { timeoutMs: 8000 });
}

export async function fetchGallery({ category = '', page = 1, perPage = 48 } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'all') params.set('category', category);
  params.set('page', String(page));
  params.set('per_page', String(perPage));
  return request(`/gallery?${params.toString()}`, { timeoutMs: 8000 });
}

export async function fetchReviews() {
  return request('/reviews', { timeoutMs: 8000 });
}

export async function fetchBlogPosts({ page = 1, perPage = 12, category = '' } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('per_page', String(perPage));
  if (category && category !== 'all') params.set('category', category);
  return request(`/posts?${params.toString()}`, { timeoutMs: 8000 });
}

export async function fetchBlogPostBySlug(slug) {
  return request(`/posts/${encodeURIComponent(slug)}`, { timeoutMs: 8000 });
}

export async function fetchFormToken() {
  try {
    return await request('/token', { timeoutMs: 5000 });
  } catch {
    return null;
  }
}

/**
 * Submit a real booking inquiry to the Node.js backend.
 * Never fakes success: throws ApiError when backend cannot save the inquiry.
 */
export async function submitBookingInquiry(payload) {
  return request('/inquiries', {
    method: 'POST',
    body: {
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      email: payload.email.trim(),
      service: payload.service.trim(),
      package_name: payload.packageName ? payload.packageName.trim() : '',
      event_date: payload.eventDate,
      event_location: payload.location.trim(),
      guests: payload.guests ? Number(payload.guests) : 0,
      budget: payload.budget.trim(),
      requirements: (payload.requirements || '').trim(),
      website: payload.website || '',
      form_token: payload.formToken || '',
      form_ts: payload.formTs || 0,
    },
    timeoutMs: 15000,
  });
}

export async function submitContactMessage(payload) {
  return request('/contact', {
    method: 'POST',
    body: {
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: (payload.phone || '').trim(),
      subject: (payload.subject || 'General Inquiry').trim(),
      message: payload.message.trim(),
      website: payload.website || '',
    },
    timeoutMs: 15000,
  });
}

export async function subscribeNewsletter(email, website = '') {
  return request('/newsletter', {
    method: 'POST',
    body: { email: email.trim(), website },
    timeoutMs: 10000,
  });
}

// ---- Admin API (HttpOnly cookie session) ----

export const adminApi = {
  login: (email, password) =>
    request('/admin/login', { method: 'POST', body: { email, password } }),
  logout: () => request('/admin/logout', { method: 'POST' }),
  me: () => request('/admin/me'),
  getOverview: () => request('/admin/overview'),

  getInquiries: () => request('/admin/inquiries'),
  updateInquiry: (id, payload) =>
    request(`/admin/inquiries/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload }),
  deleteInquiry: (id) =>
    request(`/admin/inquiries/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  exportInquiriesUrl: () => `${getApiBaseUrl()}/admin/export/inquiries.csv`,

  getPackages: () => request('/admin/packages'),
  createPackage: (payload) =>
    request('/admin/packages', { method: 'POST', body: payload }),
  updatePackage: (id, payload) =>
    request(`/admin/packages/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deletePackage: (id) =>
    request(`/admin/packages/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getGallery: () => request('/admin/gallery'),
  uploadGalleryItem: (formData) =>
    request('/admin/gallery', { method: 'POST', body: formData, isFormData: true, timeoutMs: 30000 }),
  deleteGalleryItem: (id) =>
    request(`/admin/gallery/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getReviews: () => request('/admin/reviews'),
  createReview: (payload) =>
    request('/admin/reviews', { method: 'POST', body: payload }),
  deleteReview: (id) =>
    request(`/admin/reviews/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getPosts: () => request('/admin/posts'),
  createPost: (payload) =>
    request('/admin/posts', { method: 'POST', body: payload }),
  deletePost: (id) =>
    request(`/admin/posts/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getContacts: () => request('/admin/contacts'),
  deleteContact: (id) =>
    request(`/admin/contacts/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getSubscribers: () => request('/admin/subscribers'),
  deleteSubscriber: (id) =>
    request(`/admin/subscribers/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  exportSubscribersUrl: () => `${getApiBaseUrl()}/admin/export/subscribers.csv`,

  getSettings: () => request('/admin/settings'),
  saveSettings: (payload) =>
    request('/admin/settings', { method: 'PUT', body: payload }),
  sendTestEmail: () =>
    request('/admin/test-email', { method: 'POST', timeoutMs: 20000 }),
};
