import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { renderWithProviders, seedAuthenticatedSession } from './testUtils';

describe('ProtectedRoute authentication and role-based access', () => {
  it('redirects unauthenticated visitors to /login', () => {
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>Login Gate</div>} />
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <div>Student Secret Page</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      { initialEntries: ['/student/dashboard'] }
    );

    expect(screen.getByText('Login Gate')).toBeInTheDocument();
    expect(screen.queryByText('Student Secret Page')).not.toBeInTheDocument();
  });

  it('prevents a student session from accessing warden routes', () => {
    seedAuthenticatedSession('student');

    renderWithProviders(
      <Routes>
        <Route path="/student/dashboard" element={<div>Student Home</div>} />
        <Route
          path="/warden/dashboard"
          element={
            <ProtectedRoute allowedRoles={['warden']}>
              <div>Warden Operations</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      { initialEntries: ['/warden/dashboard'] }
    );

    expect(screen.getByText('Student Home')).toBeInTheDocument();
    expect(screen.queryByText('Warden Operations')).not.toBeInTheDocument();
  });

  it('renders protected content for an authorized warden session', () => {
    seedAuthenticatedSession('warden');

    renderWithProviders(
      <Routes>
        <Route
          path="/warden/dashboard"
          element={
            <ProtectedRoute allowedRoles={['warden']}>
              <div>Warden Operations</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      { initialEntries: ['/warden/dashboard'] }
    );

    expect(screen.getByText('Warden Operations')).toBeInTheDocument();
  });

  it('prevents a warden session from accessing student routes', () => {
    seedAuthenticatedSession('warden');

    renderWithProviders(
      <Routes>
        <Route path="/warden/dashboard" element={<div>Warden Home</div>} />
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <div>Student Secret Page</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      { initialEntries: ['/student/dashboard'] }
    );

    expect(screen.getByText('Warden Home')).toBeInTheDocument();
    expect(screen.queryByText('Student Secret Page')).not.toBeInTheDocument();
  });

  it('renders protected content for an authorized student session', () => {
    seedAuthenticatedSession('student');

    renderWithProviders(
      <Routes>
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <div>Student Portal Content</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      { initialEntries: ['/student/dashboard'] }
    );

    expect(screen.getByText('Student Portal Content')).toBeInTheDocument();
  });
});
