
  import { createContext, useContext, useEffect, useState } from "react";
  import { refreshAccessToken, logoutUser } from "../services/authService";
  import { setAccessToken as setApiAccessToken } from "../services/api";

  const AuthContext = createContext();

  export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore session after page refresh
    useEffect(() => {
      let cancelled = false;

      const restoreSession = async () => {
        try {
          const data = await refreshAccessToken();

          if (!cancelled && data.success && data.accessToken) {
            setAccessToken(data.accessToken);
            setApiAccessToken(data.accessToken);
            setUser(data.user);
          }
        } catch (error) {
          if (!cancelled) {
            setUser(null);
            setAccessToken(null);
            setApiAccessToken(null);
          }
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }
      };

      restoreSession();

      return () => {
        cancelled = true;
      };
    }, []);

    // Listen for an expired session
    useEffect(() => {
      const handleSessionExpired = () => {
        setUser(null);
        setAccessToken(null);
        setApiAccessToken(null);
      };

      window.addEventListener(
        "auth:session-expired",
        handleSessionExpired
      );

      return () => {
        window.removeEventListener(
          "auth:session-expired",
          handleSessionExpired
        );
      };
    }, []);

    // Login
    const login = (loginData) => {
      setUser(loginData.user);
      setAccessToken(loginData.accessToken);
      setApiAccessToken(loginData.accessToken);
    };

    // Logout
    const logout = async () => {
      try {
        await logoutUser();
      } catch (error) {
        console.error(
          "Logout error:",
          error.response?.data || error.message
        );
      } finally {
        setUser(null);
        setAccessToken(null);
        setApiAccessToken(null);
      }
    };

    return (
      <AuthContext.Provider
        value={{
          user,
          accessToken,
          loading,
          login,
          logout,
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  };

  export const useAuth = () => {
    return useContext(AuthContext);
  };
