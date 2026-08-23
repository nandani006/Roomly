import React, { createContext, useContext, useState, useEffect } from 'react';
import { getStorageItem, setStorageItem, removeStorageItem } from '../utils/storage';
import { DEMO_USERS, authenticateUser } from '../data/users';

const AuthContext = createContext();

const AUTH_STORAGE_KEY = 'roomly_auth_user';

export const AuthProvider = ({ children }) => {
  // Read session from localStorage on startup, defaulting to Admin Aanya Kapoor for initial convenience
  const [user, setUser] = useState(() => {
    return getStorageItem(AUTH_STORAGE_KEY, DEMO_USERS[0]);
  });

  const isAuthenticated = !!user;

  useEffect(() => {
    if (user) {
      setStorageItem(AUTH_STORAGE_KEY, user);
    } else {
      removeStorageItem(AUTH_STORAGE_KEY);
    }
  }, [user]);

  /**
   * Log in user by email and password.
   * Authenticates against mock user database and stores in session.
   */
  const login = (email, password) => {
    const result = authenticateUser(email, password);
    if (result.success) {
      setUser(result.user);
      return { success: true, user: result.user };
    }
    return { success: false, error: result.error };
  };

  /**
   * Helper to login directly with a demo account object (for viva demo chips)
   */
  const loginWithDemoAccount = (roleKey) => {
    const matched = DEMO_USERS.find((u) => u.role === roleKey) || DEMO_USERS[0];
    setUser(matched);
    return { success: true, user: matched };
  };

  /**
   * Logout user, clearing state and localStorage session
   */
  const logout = () => {
    setUser(null);
    removeStorageItem(AUTH_STORAGE_KEY);
  };

  const role = user?.role || 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated,
        login,
        loginWithDemoAccount,
        logout,
        isAdmin: role === 'admin',
        isWarden: role === 'warden',
        isStudent: role === 'student',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
