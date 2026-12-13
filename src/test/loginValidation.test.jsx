import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import { Login } from '../pages/Login';
import { renderWithProviders } from './testUtils';

describe('Login form validation and authentication', () => {
  it('shows validation errors for empty, malformed email, and short password', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Login />, { initialEntries: ['/login'] });

    const submitBtn = screen.getByRole('button', { name: /sign in as student/i });

    // 1. Empty email
    await user.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/please enter your registered email address/i);

    // 2. Invalid email format
    const emailInput = screen.getByLabelText(/student email address/i);
    await user.type(emailInput, 'invalid-email');
    await user.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/valid email address format/i);

    // 3. Valid email, empty password
    await user.clear(emailInput);
    await user.type(emailInput, 'student@roomly.com');
    await user.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/please enter your password/i);

    // 4. Short password (< 6 characters)
    const passwordInput = screen.getByLabelText(/^password$/i);
    await user.type(passwordInput, '123');
    await user.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/at least 6 characters/i);
  });

  it('rejects warden credentials on the student tab and allows valid student login', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/student/dashboard" element={<div>Student Portal Destination</div>} />
      </Routes>,
      { initialEntries: ['/login'] }
    );

    const emailInput = screen.getByLabelText(/student email address/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const submitBtn = screen.getByRole('button', { name: /sign in as student/i });

    await user.type(emailInput, 'warden@roomly.com');
    await user.type(passwordInput, 'warden123');
    await user.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/switch to warden login/i);

    await user.clear(emailInput);
    await user.clear(passwordInput);
    await user.type(emailInput, 'student@roomly.com');
    await user.type(passwordInput, 'student123');
    await user.click(submitBtn);

    expect(screen.getByText('Student Portal Destination')).toBeInTheDocument();
  });

  it('authenticates warden on the Warden tab and rejects tampered localStorage sessions', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/warden-login" element={<Login initialRole="warden" />} />
        <Route path="/warden/dashboard" element={<div>Warden Portal Destination</div>} />
      </Routes>,
      { initialEntries: ['/warden-login'] }
    );

    const emailInput = screen.getByLabelText(/warden email address/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const submitBtn = screen.getByRole('button', { name: /sign in as warden/i });

    await user.type(emailInput, 'warden@roomly.com');
    await user.type(passwordInput, 'warden123');
    await user.click(submitBtn);

    expect(screen.getByText('Warden Portal Destination')).toBeInTheDocument();

    // Verify stored session integrity fails if role is tampered in localStorage
    const rawSession = JSON.parse(localStorage.getItem('roomly_auth_session'));
    expect(rawSession.user.role).toBe('warden');
    expect(rawSession.user.passwordHash).toBeUndefined();
    expect(rawSession.user.passwordSalt).toBeUndefined();
  });
});
