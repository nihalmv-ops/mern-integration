import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  clearStoredToken,
  getCurrentUser,
  getStoredToken,
  loginUser,
  logoutUser,
  registerUser,
  setStoredToken,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  // Restore authenticated user session once on startup when a saved token exists
  useEffect(() => {
    let isActive = true;

    const restoreSession = async () => {
      const savedToken = getStoredToken();
      if (!savedToken) {
        if (isActive) {
          setUser(null);
          setToken(null);
          setLoading(false);
        }
        return;
      }

      try {
        const data = await getCurrentUser();
        if (isActive) {
          setUser(data.user || null);
          setToken(savedToken);
        }
      } catch {
        clearStoredToken();
        if (isActive) {
          setUser(null);
          setToken(null);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isActive = false;
    };
  }, []);

  // Clear auth state immediately if any protected API call reports 401 Unauthorized
  useEffect(() => {
    const handleUnauthorized = () => {
      clearStoredToken();
      setToken(null);
      setUser(null);
    };

    window.addEventListener('smartcrm:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('smartcrm:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    if (data.token) {
      setStoredToken(data.token);
      setToken(data.token);
    }
    setUser(data.user || null);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await registerUser(payload);
    // Backend returns token + user on registration; store session if present
    if (data.token) {
      setStoredToken(data.token);
      setToken(data.token);
      setUser(data.user || null);
    }
    return data;
  }, []);

  const logout = useCallback(() => {
    logoutUser();
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
