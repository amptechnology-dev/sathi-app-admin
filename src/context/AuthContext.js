import React, {
  createContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { getToken, getUser, removeSession, storeSession } from '../utils/storage';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const logoutTimeout = useRef(null);

  const logout = useCallback(async () => {
    try {
      clearTimeout(logoutTimeout.current);
      setIsAuthenticated(false);
      setUser(null);
      setAuthToken(null);
      setIsLoading(false);

      // ✅ remove both token + user
      await removeSession();
    } catch (e) {
      console.warn("Error during logout cleanup", e);
    }
  }, []);



  const setLogoutTimer = useCallback(
    exp => {
      if (logoutTimeout.current) clearTimeout(logoutTimeout.current);
      const currentTime = Date.now() / 1000;
      const expiresIn = exp - currentTime;

      if (expiresIn > 0) {
        logoutTimeout.current = setTimeout(() => {
          logout();
        }, expiresIn * 1000);
      } else {
        logout();
      }
    },
    [logout],
  );

  const checkAuth = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = await getToken();
      const storedUser = await getUser();

      if (!token || !storedUser) {
        await logout();
        return;
      }

      const decoded = jwtDecode(token);
      const currentTime = Date.now() / 1000;

      if (decoded.exp && decoded.exp < currentTime) {
        await logout();
      } else {
        setIsAuthenticated(true);
        setUser(storedUser);   // ✅ backend user restored
        setAuthToken(token);
        setLogoutTimer(decoded.exp);
      }
    } catch (err) {
      console.error("Auth check failed:", err);
      await logout();
    } finally {
      setIsLoading(false);
    }
  }, [logout, setLogoutTimer]);



  const login = useCallback(
    async (token, user) => {
      try {
        const decoded = jwtDecode(token);

        // ✅ clear old session
        await removeSession();

        // ✅ store token + full user from backend
        await storeSession(token, user);

        setIsAuthenticated(true);
        setUser(user);          // ✅ not decoded
        setAuthToken(token);
        setLogoutTimer(decoded.exp);
      } catch (err) {
        console.error("Login failed:", err);
        await logout();
        throw new Error("Invalid login token");
      }
    },
    [logout, setLogoutTimer]
  );


  useEffect(() => {
    checkAuth();
    return () => {
      if (logoutTimeout.current) clearTimeout(logoutTimeout.current);
    };
  }, [checkAuth]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        user,
        token: authToken,
        login,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
