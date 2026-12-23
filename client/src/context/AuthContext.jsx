import { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../api.js';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // When the page loads, ask the server who is logged in
  useEffect(() => {
    api
      .getMe()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (details) => setUser(await api.login(details));
  const register = async (details) => setUser(await api.register(details));
  const logout = async () => {
    await api.logout();
    setUser(null);
  };
  // The server says the login has expired, so forget the user here too
  const sessionExpired = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, sessionExpired }}>
      {children}
    </AuthContext.Provider>
  );
}
