import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import { HostelProvider } from '../context/HostelContext';
import { computeSessionIntegrityToken } from '../utils/authCrypto';
import { DEMO_USERS, sanitizeUser } from '../data/users';

export const seedAuthenticatedSession = (role = 'student') => {
  const account = DEMO_USERS.find((u) => u.role === role);
  const safeUser = sanitizeUser(account);
  const issuedAt = Date.now();
  const integrityToken = computeSessionIntegrityToken({
    id: safeUser.id,
    email: safeUser.email,
    role: safeUser.role,
    issuedAt,
  });

  localStorage.setItem(
    'roomly_auth_session',
    JSON.stringify({
      user: safeUser,
      issuedAt,
      expiresAt: issuedAt + 12 * 60 * 60 * 1000,
      rememberMe: true,
      integrityToken,
      authMode: 'demo-frontend-only',
    })
  );

  return safeUser;
};

export const renderWithProviders = (ui, { initialEntries = ['/'] } = {}) => {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <ToastProvider>
        <AuthProvider>
          <HostelProvider>{ui}</HostelProvider>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
};
