import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setUnauthorizedHandler, tokenStore } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // True until we know whether a saved token is still valid, so protected pages do not flash.
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!tokenStore.get()) return;
    api
      .me()
      .then(({ user: me }) => setUser(me))
      // Only a rejected token ends the session; a sleeping or unreachable server keeps it so a reload can retry.
      .catch((err) => {
        if (err?.status === 401) logout();
      })
      .finally(() => setLoading(false));
  }, [logout]);

  const handleAuth = useCallback(({ token, user: authed }) => {
    tokenStore.set(token);
    setUser(authed);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login: async (credentials) => handleAuth(await api.login(credentials)),
      register: async (details) => handleAuth(await api.register(details)),
      logout,
      setUser,
    }),
    [user, loading, handleAuth, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
