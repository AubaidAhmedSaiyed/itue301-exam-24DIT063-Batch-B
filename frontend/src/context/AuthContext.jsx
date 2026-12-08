import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const saved = () => {
  try {
    return JSON.parse(localStorage.getItem('auth')) || { user: null, token: null, role: null };
  } catch {
    return { user: null, token: null, role: null };
  }
};

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(saved);

  // data = { token, user: { id, name, role } } from POST /auth/login
  const login = (data) => {
    const next = { user: data.user, token: data.token, role: data.user.role };
    setAuth(next);
    localStorage.setItem('auth', JSON.stringify(next));
  };

  const logout = () => {
    setAuth({ user: null, token: null, role: null });
    localStorage.removeItem('auth');
  };

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
