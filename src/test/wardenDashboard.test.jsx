import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { WardenDashboard } from '../pages/warden/WardenDashboard';
import { AppRoutes } from '../App';
import { renderWithProviders, seedAuthenticatedSession } from './testUtils';

describe('WardenDashboard and AppRoutes rendering', () => {
  it('renders warden greeting, operational KPI cards, queues, and dining schedule', () => {
    seedAuthenticatedSession('warden');

    renderWithProviders(<WardenDashboard />, {
      initialEntries: ['/warden/dashboard'],
    });

    expect(screen.getByRole('heading', { name: /good morning, neha/i })).toBeInTheDocument();
    expect(screen.getByText("Today's Roll-Call")).toBeInTheDocument();
    expect(screen.getByText('Pending Gatepasses')).toBeInTheDocument();
    expect(screen.getByText('Pending Hostel Fees')).toBeInTheDocument();
    expect(screen.getByText('Open Issues')).toBeInTheDocument();
    expect(screen.getByText('Pending Leave Approvals')).toBeInTheDocument();
    expect(screen.getByText('Active Facility Tickets')).toBeInTheDocument();
    expect(screen.getByText("Today's Dining Schedule")).toBeInTheDocument();
    expect(screen.getByText('Recent Hostel Activity')).toBeInTheDocument();
  });

  it('loads lazy-split warden dashboard through AppRoutes with Suspense', async () => {
    seedAuthenticatedSession('warden');

    renderWithProviders(<AppRoutes />, {
      initialEntries: ['/warden/dashboard'],
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /good morning, neha/i })).toBeInTheDocument();
    });
  });

  it('redirects unknown routes to /login when unauthenticated', async () => {
    renderWithProviders(<AppRoutes />, {
      initialEntries: ['/non-existent-route'],
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /student portal login/i })).toBeInTheDocument();
    });
  });
});
