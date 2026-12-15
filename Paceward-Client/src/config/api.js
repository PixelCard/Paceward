// API Configuration
// Change BASE_URL here if backend runs on different port
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export const API_TIMEOUT = 5000; // 5 seconds

export const API_ENDPOINTS = {
  ACCOUNTS: `${API_BASE_URL}/api/accounts`,
  ACCOUNT_BLOCKS: `${API_BASE_URL}/api/account-blocks`,
};
