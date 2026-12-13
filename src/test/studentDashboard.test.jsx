import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { StudentDashboard } from '../pages/student/StudentDashboard';
import { renderWithProviders, seedAuthenticatedSession } from './testUtils';

describe('StudentDashboard rendering', () => {
  it('renders resident greeting, room details, KPI cards, and mess menu for signed-in student', () => {
    seedAuthenticatedSession('student');

    renderWithProviders(<StudentDashboard />, {
      initialEntries: ['/student/dashboard'],
    });

    expect(screen.getByRole('heading', { name: /welcome back, rahul/i })).toBeInTheDocument();
    expect(screen.getByText('ST1024')).toBeInTheDocument();
    expect(screen.getByText(/rose hostel • room 203 \(bed 2\)/i)).toBeInTheDocument();

    expect(screen.getByText('My Room & Bed')).toBeInTheDocument();
    expect(screen.getByText('Pending Fee')).toBeInTheDocument();
    expect(screen.getByText("Today's Mess Menu")).toBeInTheDocument();
    expect(screen.getByText('My Roommates')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /apply gatepass/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /report issue/i })).toBeInTheDocument();
  });
});
