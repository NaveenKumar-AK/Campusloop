import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('campusloop_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('campusloop_token') || null);
  const [loading, setLoading] = useState(true);

  // Initialize auth check on mount
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('campusloop_token');
      if (storedToken) {
        try {
          const res = await API.get('/auth/me');
          if (res.data && res.data.success) {
            setUser(res.data.user);
            localStorage.setItem('campusloop_user', JSON.stringify(res.data.user));
          }
        } catch (err) {
          console.error('Failed to verify token on app launch:', err);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  // Register user
  const register = async (userData) => {
    try {
      const res = await API.post('/auth/register', userData);
      if (res.data && res.data.success) {
        const { token: newToken, user: newUser } = res.data;
        setToken(newToken);
        setUser(newUser);
        localStorage.setItem('campusloop_token', newToken);
        localStorage.setItem('campusloop_user', JSON.stringify(newUser));
        return { success: true, message: res.data.message };
      }
      return { success: false, message: 'Registration failed' };
    } catch (err) {
      const msg = err.response?.data?.message || 'Server error during registration';
      return { success: false, message: msg };
    }
  };

  // Login user
  const login = async (email, password) => {
    try {
      const res = await API.post('/auth/login', { email, password });
      if (res.data && res.data.success) {
        const { token: newToken, user: newUser } = res.data;
        setToken(newToken);
        setUser(newUser);
        localStorage.setItem('campusloop_token', newToken);
        localStorage.setItem('campusloop_user', JSON.stringify(newUser));
        return { success: true, message: res.data.message };
      }
      return { success: false, message: 'Login failed' };
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password';
      return { success: false, message: msg };
    }
  };

  // Update Profile
  const updateProfile = async (profileData) => {
    try {
      const res = await API.put('/users/profile', profileData);
      if (res.data && res.data.success) {
        const updatedUser = res.data.user;
        setUser(updatedUser);
        localStorage.setItem('campusloop_user', JSON.stringify(updatedUser));
        return { success: true, message: res.data.message };
      }
      return { success: false, message: 'Failed to update profile' };
    } catch (err) {
      const msg = err.response?.data?.message || 'Error updating profile';
      return { success: false, message: msg };
    }
  };

  // Refresh user data (e.g. contribution credit updates)
  const refreshUser = async () => {
    if (!token) return;
    try {
      const res = await API.get('/auth/me');
      if (res.data && res.data.success) {
        setUser(res.data.user);
        localStorage.setItem('campusloop_user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      console.error('Error refreshing user details:', err);
    }
  };

  // Logout
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('campusloop_token');
    localStorage.removeItem('campusloop_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        logout,
        updateProfile,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
