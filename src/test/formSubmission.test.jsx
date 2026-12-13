import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AddComplaintModal } from '../components/complaints/AddComplaintModal';
import { ApplyLeaveModal } from '../components/leave/ApplyLeaveModal';
import { NoticeModal } from '../components/notices/NoticeModal';
import { Signup } from '../pages/Signup';
import { useHostel } from '../context/HostelContext';
import { renderWithProviders, seedAuthenticatedSession } from './testUtils';

const ComplaintHarness = () => {
  const { complaints } = useHostel();
  const [open, setOpen] = React.useState(true);
  return (
    <div>
      <span data-testid="complaint-count">{complaints.length}</span>
      {complaints[0] && <span data-testid="latest-complaint">{complaints[0].title}</span>}
      <AddComplaintModal isOpen={open} onClose={() => setOpen(false)} />
    </div>
  );
};

describe('Form validation and submission behaviour', () => {
  it('validates complaint inputs and submits a new maintenance ticket', async () => {
    const user = userEvent.setup();
    seedAuthenticatedSession('student');

    renderWithProviders(<ComplaintHarness />);

    const initialCount = Number(screen.getByTestId('complaint-count').textContent);

    // Attempt empty submission -> shows validation alert
    await user.click(screen.getByRole('button', { name: /submit issue/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/at least 4 characters/i);

    await user.type(screen.getByLabelText(/issue title/i), 'Leaking tap');
    await user.type(screen.getByLabelText(/description/i), 'Short');
    await user.click(screen.getByRole('button', { name: /submit issue/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/at least 10 characters/i);

    await user.clear(screen.getByLabelText(/description/i));
    await user.type(
      screen.getByLabelText(/description/i),
      'Bathroom sink tap has been dripping continuously since morning.'
    );
    await user.click(screen.getByRole('button', { name: /submit issue/i }));

    expect(Number(screen.getByTestId('complaint-count').textContent)).toBe(initialCount + 1);
    expect(screen.getByTestId('latest-complaint')).toHaveTextContent('Leaking tap');
  });

  it('validates confirm password mismatch and registers a new student account on Signup', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Signup />, { initialEntries: ['/signup'] });

    await user.type(screen.getByLabelText(/full name/i), 'Ananya Verma');
    await user.type(screen.getByLabelText(/email address/i), 'ananya.verma@college.edu');
    await user.type(screen.getByLabelText(/student id/i), 'ST9001');
    await user.type(screen.getByLabelText(/contact number/i), '9876543219');
    await user.type(screen.getByLabelText(/^password \*/i), 'secret123');
    await user.type(screen.getByLabelText(/^confirm password/i), 'different123');

    await user.click(screen.getByRole('button', { name: /create student account/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/do not match/i);

    await user.clear(screen.getByLabelText(/^confirm password/i));
    await user.type(screen.getByLabelText(/^confirm password/i), 'secret123');
    await user.click(screen.getByRole('button', { name: /create student account/i }));

    expect(screen.getByText(/registration successful/i)).toBeInTheDocument();
    expect(screen.getByText(/room not allocated/i)).toBeInTheDocument();
  });

  it('validates gatepass application inputs and submits a new leave request', async () => {
    const user = userEvent.setup();
    seedAuthenticatedSession('student');

    const LeaveHarness = () => {
      const { leaveRequests } = useHostel();
      const [open, setOpen] = React.useState(true);
      return (
        <div>
          <span data-testid="leave-count">{leaveRequests.length}</span>
          <ApplyLeaveModal isOpen={open} onClose={() => setOpen(false)} />
        </div>
      );
    };

    renderWithProviders(<LeaveHarness />);
    const initialCount = Number(screen.getByTestId('leave-count').textContent);

    await user.click(screen.getByRole('button', { name: /submit gatepass application/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/destination/i);

    await user.type(screen.getByLabelText(/destination \/ city/i), 'Jaipur');
    await user.clear(screen.getByLabelText(/parent \/ emergency contact/i));
    await user.type(screen.getByLabelText(/parent \/ emergency contact/i), '9876543210');
    await user.type(screen.getByLabelText(/reason for leaving/i), 'Family function over weekend');
    await user.click(screen.getByRole('button', { name: /submit gatepass application/i }));

    expect(Number(screen.getByTestId('leave-count').textContent)).toBe(initialCount + 1);
  });

  it('validates notice inputs and publishes a new notice', async () => {
    const user = userEvent.setup();
    seedAuthenticatedSession('warden');

    const NoticeHarness = () => {
      const { notices } = useHostel();
      const [open, setOpen] = React.useState(true);
      return (
        <div>
          <span data-testid="notice-count">{notices.length}</span>
          {notices[0] && <span data-testid="latest-notice">{notices[0].title}</span>}
          <NoticeModal isOpen={open} onClose={() => setOpen(false)} noticeToEdit={null} />
        </div>
      );
    };

    renderWithProviders(<NoticeHarness />);
    const initialCount = Number(screen.getByTestId('notice-count').textContent);

    await user.click(screen.getByRole('button', { name: /publish notice/i }));
    const alerts = screen.getAllByRole('alert');
    expect(alerts[0]).toHaveTextContent(/at least 5 characters/i);

    await user.type(screen.getByLabelText(/notice title/i), 'Water Tank Maintenance');
    await user.type(
      screen.getByLabelText(/notice content \/ description/i),
      'Water supply will pause from 2 PM to 4 PM on Sunday for cleaning.'
    );
    await user.click(screen.getByRole('button', { name: /publish notice/i }));

    expect(Number(screen.getByTestId('notice-count').textContent)).toBe(initialCount + 1);
    expect(screen.getByTestId('latest-notice')).toHaveTextContent('Water Tank Maintenance');
  });
});
