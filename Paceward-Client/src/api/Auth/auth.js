import axios from '../../config/axios';

export const googleLoginApi = async (idToken) => {
  return await axios.post('/auth/google-login', { idToken });
};

export const facebookLoginAPI = async (accessToken) => {
  return await axios.post('/auth/login-facebook', { accessToken });
};

export const localLoginApi = async (email, password) => {
  return await axios.post('/auth/login-local', { email, password });
};

export const registerLocalApi = async (payload) => {
  return await axios.post('/auth/register-local', payload);
};

export const forgotPasswordApi = async (email) => {
  return await axios.post('/auth/forgot-password', { email });
};

export const resetPasswordApi = async (payload) => {
  return await axios.post('/auth/reset-password', payload);
};

export const changePasswordApi = async (payload, accessToken) => {
  return await axios.post('/auth/change-password', payload, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
};

export const setPasswordApi = async (payload, accessToken) => {
  return await axios.post('/auth/set-password', payload, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
};

export const logoutApi = async () => {
  return await axios.post('/auth/logout');
};
