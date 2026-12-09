 import {
  createContext,
  useEffect,
  useState
} from 'react';

import api from '../services/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkAuth() {
      const token = localStorage.getItem('voxhire_token');

      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const r = await api.get('/auth/me');

        if (active) setUser(r.data.user);
      } catch {
        localStorage.removeItem('voxhire_token');

        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    checkAuth();

    return () => {
      active = false;
    };
  }, []);

  const authenticate = async (path, data) => {
    const r = await api.post(`/auth/${path}`, data);

    localStorage.setItem('voxhire_token', r.data.token);
    setUser(r.data.user);

    return r.data.user;
  };

  const logout = () => {
    localStorage.removeItem('voxhire_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authenticate,
        logout,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}