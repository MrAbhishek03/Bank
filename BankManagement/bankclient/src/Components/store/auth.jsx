import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

// Create AuthContext
const AuthContext = createContext();

// AuthProvider component
export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(localStorage.getItem("access_token"));
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem("refresh_token"));
  const [userData, setUserData] = useState(
    JSON.parse(localStorage.getItem("user")) || { role: "Unknown" }
  );
  const [loading, setLoading] = useState(true);
  

  // ✅ mark loading false when app starts
  useEffect(() => {
    setLoading(false);
  }, []);

  // Function to store tokens
  const storeTokens = (newAccessToken, newRefreshToken) => {
    localStorage.setItem("access_token", newAccessToken);
    localStorage.setItem("refresh_token", newRefreshToken);
    setAccessToken(newAccessToken);
    setRefreshToken(newRefreshToken);
  };

  // Function to log out user
  const logOutUser = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    setAccessToken(null);
    setRefreshToken(null);
    setUserData({userRole:"Unknown"});
  };

  // Function to refresh access token
  const refreshAccessToken = async () => {
    try {
      const response = await axios.post("http://localhost:8000/api/token/refresh/", {
        refresh: refreshToken,
      });

      if (response.status === 200) {
        storeTokens(response.data.access, refreshToken);
        return response.data.access;
      }
    } catch (error) {
      console.error("Token refresh failed:", error);
      logOutUser();
      return null;
    }
  };

  // Axios interceptors
  axios.interceptors.request.use(
    (config) => {
      if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
      return config;
    },
    (error) => Promise.reject(error)
  );

  axios.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      if (error.response?.status === 401 && refreshToken && !originalRequest._retry) {
        originalRequest._retry = true;
        const newAccessToken = await refreshAccessToken();

        if (newAccessToken) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return axios(originalRequest);
        }
      }

      return Promise.reject(error);
    }
  );

  const contextData = {
    accessToken,
    refreshToken,
    userData,
    setUserData,
    loading,
    storeTokens,
    logOutUser,
    refreshAccessToken
    
  };

  return <AuthContext.Provider value={contextData}>{children}</AuthContext.Provider>;
};

// Custom hook to use AuthContext
export const useAuth = () => useContext(AuthContext);
