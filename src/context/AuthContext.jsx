import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  ALLOWED_ROLES,
  authenticateUser,
  registerStudentAccount,
  sanitizeUser,
  verifyAuthoritativeUser
} from '../data/users';
import { computeSessionIntegrityToken } from '../utils/authCrypto';

const AuthContext = createContext();

const SESSION_KEY = 'roomly_auth_session';
const LEGACY_AUTH_KEY = 'roomly_auth_user';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours demo session lifetime

const clearAllAuthStorage = () => {
  try {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(LEGACY_AUTH_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch (error) {
    console.error('Error clearing auth storage', error);
  }
};

const readStoredSession = () => {
  try {
    localStorage.removeItem(LEGACY_AUTH_KEY);
  } catch {}

  const parseFrom = (storage) => {
    try {
      const raw = storage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.user || !ALLOWED_ROLES.includes(parsed.user.role)) {
        return { invalid: true };
      }
      if (!parsed.expiresAt || Date.now() > parsed.expiresAt) {
        return { expired: true };
      }

      // Verify integrity signature + authoritative user record to block localStorage role tampering
      const expectedToken = computeSessionIntegrityToken({
        id: parsed.user.id,
        email: parsed.user.email,
        role: parsed.user.role,
        issuedAt: parsed.issuedAt,
      });
      if (!parsed.integrityToken || parsed.integrityToken !== expectedToken) {
        return { invalid: true };
      }

      const authoritativeUser = verifyAuthoritativeUser(parsed.user);
      if (!authoritativeUser) {
        return { invalid: true };
      }

      return {
        user: { ...authoritativeUser, ...sanitizeUser(parsed.user), role: authoritativeUser.role },
        rememberMe: Boolean(parsed.rememberMe),
        issuedAt: parsed.issuedAt,
        expiresAt: parsed.expiresAt,
      };
    } catch {
      return { invalid: true };
    }
  };

  const sessionMatch = parseFrom(sessionStorage);
  if (sessionMatch) {
    if (sessionMatch.expired || sessionMatch.invalid) {
      clearAllAuthStorage();
      return {
        user: null,
        issuedAt: null,
        statusMessage: sessionMatch.expired
          ? 'Your session expired. Please sign in again.'
          : 'Session integrity check failed. Please sign in again.',
      };
    }
    return {
      user: sessionMatch.user,
      issuedAt: sessionMatch.issuedAt,
      rememberMe: false,
      statusMessage: '',
    };
  }

  const localMatch = parseFrom(localStorage);
  if (localMatch) {
    if (localMatch.expired || localMatch.invalid) {
      clearAllAuthStorage();
      return {
        user: null,
        issuedAt: null,
        statusMessage: localMatch.expired
          ? 'Your session expired. Please sign in again.'
          : 'Session integrity check failed. Please sign in again.',
      };
    }
    return {
      user: localMatch.user,
      issuedAt: localMatch.issuedAt,
      rememberMe: true,
      statusMessage: '',
    };
  }

  return { user: null, issuedAt: null, rememberMe: true, statusMessage: '' };
};

const persistSession = (user, rememberMe, issuedAtOverride = null) => {
  clearAllAuthStorage();
  if (!user) return;
  const safeUser = sanitizeUser(user);
  const issuedAt = issuedAtOverride || Date.now();
  const integrityToken = computeSessionIntegrityToken({
    id: safeUser.id,
    email: safeUser.email,
    role: safeUser.role,
    issuedAt,
  });

  const payload = JSON.stringify({
    user: safeUser,
    issuedAt,
    expiresAt: issuedAt + SESSION_TTL_MS,
    rememberMe: Boolean(rememberMe),
    integrityToken,
    authMode: 'demo-frontend-only',
  });
  try {
    if (rememberMe) {
      localStorage.setItem(SESSION_KEY, payload);
    } else {
      sessionStorage.setItem(SESSION_KEY, payload);
    }
  } catch (error) {
    console.error('Error saving auth session', error);
  }
};

export const AuthProvider = ({ children }) => {
  const [initialState] = useState(() => readStoredSession());
  const [user, setUser] = useState(initialState.user);
  const [sessionIssuedAt, setSessionIssuedAt] = useState(initialState.issuedAt);
  const [rememberSession, setRememberSession] = useState(initialState.rememberMe ?? true);
  const [authNotice, setAuthNotice] = useState(initialState.statusMessage || '');

  const isAuthenticated = Boolean(user && ALLOWED_ROLES.includes(user.role));

  useEffect(() => {
    if (user && ALLOWED_ROLES.includes(user.role)) {
      const issued = sessionIssuedAt || Date.now();
      if (!sessionIssuedAt) setSessionIssuedAt(issued);
      persistSession(user, rememberSession, issued);
    } else {
      clearAllAuthStorage();
    }
  }, [user, rememberSession, sessionIssuedAt]);

  // Re-validate session if storage is manually edited in another tab or DevTools
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === SESSION_KEY || e.key === null) {
        const rechecked = readStoredSession();
        setUser(rechecked.user);
        setSessionIssuedAt(rechecked.issuedAt);
        if (rechecked.statusMessage) {
          setAuthNotice(rechecked.statusMessage);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  /**
   * Demonstration-level email/password login (no backend).
   * Requires matching credentials and optionally enforces role portal selection.
   */
  const login = useCallback((email, password, rememberMe = true, expectedRole = null) => {
    const result = authenticateUser(email, password, expectedRole);
    if (result.success) {
      const issued = Date.now();
      setAuthNotice('');
      setRememberSession(Boolean(rememberMe));
      setSessionIssuedAt(issued);
      setUser(result.user);
      return { success: true, user: result.user };
    }
    return { success: false, error: result.error };
  }, []);

  /**
   * Public student self-registration (strictly creates 'student' role accounts only).
   */
  const registerStudent = useCallback((registrationData) => {
    return registerStudentAccount(registrationData);
  }, []);

  const updateUserProfile = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      // Prevent changing authoritative identity fields (role, id, studentId, email) through profile updates
      const {
        role: _ignoredRole,
        id: _ignoredId,
        studentId: _ignoredSid,
        email: _ignoredEmail,
        ...safeUpdates
      } = updates || {};
      return sanitizeUser({ ...prev, ...safeUpdates });
    });
  }, []);

  const clearAuthNotice = useCallback(() => setAuthNotice(''), []);

  const logout = useCallback(() => {
    setUser(null);
    setSessionIssuedAt(null);
    setAuthNotice('');
    clearAllAuthStorage();
  }, []);

  const role = isAuthenticated ? user.role : null;

  const contextValue = useMemo(
    () => ({
      user,
      role,
      isAuthenticated,
      authNotice,
      clearAuthNotice,
      login,
      registerStudent,
      updateUserProfile,
      logout,
      isWarden: role === 'warden',
      isStudent: role === 'student',
    }),
    [user, role, isAuthenticated, authNotice, clearAuthNotice, login, registerStudent, updateUserProfile, logout]
  );

  return (
    <AuthContext.Provider value={contextValue}>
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
