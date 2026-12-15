import axios from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}/api`,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = String(error?.config?.url || '');
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
    const skipAuthRedirect = Boolean(error?.config?.skipAuthRedirect);

    // Do not force-redirect on refresh/login calls.
    const isAuthFlowRequest =
      requestUrl.includes('/Token/refresh') ||
      requestUrl.includes('/auth/google-login') ||
      requestUrl.includes('/auth/login-facebook') ||
      requestUrl.includes('/auth/logout');

    if (!isAuthFlowRequest && !skipAuthRedirect && status === 401 && typeof window !== 'undefined') {
      if (currentPath !== '/unauthorized' && currentPath !== '/login') {
        window.location.assign('/unauthorized');
      }
    }

    if (!isAuthFlowRequest && !skipAuthRedirect && status === 403 && typeof window !== 'undefined') {
      if (currentPath !== '/forbidden') {
        window.location.assign('/forbidden');
      }
    }

    // Server is down / network issue / CORS / timeout: no HTTP response returned.
    if (!isAuthFlowRequest && !error?.response && typeof window !== 'undefined') {
      if (currentPath !== '/server-error') {
        const message =
          error?.message ||
          'Khong the ket noi den server. Vui long kiem tra backend hoac mang.';
        const query = `?status=${encodeURIComponent('NETWORK')}&message=${encodeURIComponent(message)}`;
        window.location.assign(`/server-error${query}`);
      }
    }

    if (status >= 500 && typeof window !== 'undefined') {
      if (currentPath !== '/server-error') {
        const message =
          error?.response?.data?.message ||
          'He thong dang gap su co. Vui long thu lai sau.';
        const query = `?status=${encodeURIComponent(status)}&message=${encodeURIComponent(message)}`;
        window.location.assign(`/server-error${query}`);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
