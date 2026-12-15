import React, { createContext, useEffect, useMemo, useState, useContext } from 'react';

const AUTH_STORAGE_KEY = 'urbanstep_auth';
const EMPTY_AUTH = {
  accessToken: null,
  accountId: null,
  role: null,
  user: null,
  avatar: null,
};

const AuthContext = createContext({});

const loadAuthFromStorage = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return EMPTY_AUTH;
    const parsed = JSON.parse(raw);
    return { ...EMPTY_AUTH, ...parsed };
  } catch {
    return EMPTY_AUTH;
  }
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(loadAuthFromStorage);

  useEffect(() => {
    const hasSession = Boolean(auth?.accessToken);
    if (!hasSession) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return;
    }

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ ...EMPTY_AUTH, ...auth }));
  }, [auth]);

  const value = useMemo(() => ({ auth, setAuth }), [auth]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export default AuthContext;
