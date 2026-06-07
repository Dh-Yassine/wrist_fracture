import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

const SESSION_TIMEOUT = 60 * 60 * 1000; // 1 heure en millisecondes

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Déconnexion automatique après inactivité
  const logout = useCallback(async () => {
    try {
      const refresh = localStorage.getItem('refresh_token');
      if (refresh) await api.post('/auth/logout/', { refresh });
    } catch {}
    localStorage.clear();
    setUser(null);
    window.location.href = '/login';
  }, []);

  // Timer d'expiration de session
  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(() => {
      alert('Session expirée. Veuillez vous reconnecter.');
      logout();
    }, SESSION_TIMEOUT);
    return () => clearTimeout(timer);
  }, [user, logout]);

  // Vérifier token au démarrage
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      api.get('/auth/me/')
        .then(res => setUser(res.data))
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [logout]);

  const login = async (username, password) => {
    const res = await api.post('/auth/login/', { username, password });
    localStorage.setItem('access_token', res.data.access);
    localStorage.setItem('refresh_token', res.data.refresh);
    // Récupérer les infos utilisateur depuis /me/
    const me = await api.get('/auth/me/');
    setUser(me.data);  // ← corriger ici
};

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);