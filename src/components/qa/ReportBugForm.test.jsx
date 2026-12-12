import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReportBugForm from './ReportBugForm';

jest.mock('@/app/qa/actions', () => ({
  fileBugReport: jest.fn(),
}));

import { fileBugReport } from '@/app/qa/actions';

async function fillAndSend(user) {
  await user.type(screen.getByLabelText(/^Bug title/), 'Sort resets');
  await user.type(screen.getByLabelText(/^Description/), 'It jumps back to A–Z');
  await user.click(screen.getByRole('button', { name: 'Report bug on GitHub' }));
}

describe('ReportBugForm', () => {
  beforeEach(() => jest.clearAllMocks());

  it('labels every field, marking the required ones', () => {
    render(<ReportBugForm />);

    expect(screen.getByLabelText(/^Bug title/)).toBeRequired();
    expect(screen.getByLabelText(/^Description/)).toBeRequired();
    for (const label of [
      'Steps to reproduce',
      'Expected',
      'Actual',
      'Environment',
      'Console logs or error messages',
    ]) {
      expect(screen.getByLabelText(label)).not.toBeRequired();
    }
  });

  it('fills in the environment from the browser', () => {
    render(<ReportBugForm />);
    expect(screen.getByLabelText('Environment')).toHaveValue(navigator.userAgent);
  });

  it('sends the form and shows the new issue', async () => {
    const user = userEvent.setup();
    fileBugReport.mockResolvedValue({
      success: true,
      issueNumber: 42,
      issueUrl: 'https://github.com/example/repo/issues/42',
    });
    render(<ReportBugForm />);

    await fillAndSend(user);

    const sent = fileBugReport.mock.calls[0][0];
    expect(sent.get('title')).toBe('Sort resets');
    expect(sent.get('description')).toBe('It jumps back to A–Z');

    expect(await screen.findByRole('heading', { name: 'Bug filed' })).toBeInTheDocument();
    expect(screen.getByText(/Issue #42 created/)).toBeInTheDocument();
    const link = screen.getByRole('link', { name: /View on GitHub/ });
    expect(link).toHaveAttribute('href', 'https://github.com/example/repo/issues/42');
    expect(link).toHaveAttribute('target', '_blank');

    await user.click(screen.getByRole('button', { name: 'Report another' }));
    expect(screen.getByLabelText(/^Bug title/)).toHaveValue('');
  });

  it('points to the existing issue for a duplicate', async () => {
    const user = userEvent.setup();
    fileBugReport.mockResolvedValue({
      duplicate: true,
      issueNumber: 7,
      issueUrl: 'https://github.com/example/repo/issues/7',
    });
    render(<ReportBugForm />);

    await fillAndSend(user);

    expect(await screen.findByRole('heading', { name: 'Already reported' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View existing issue/ })).toHaveAttribute(
      'href',
      'https://github.com/example/repo/issues/7'
    );
  });

  it('announces the server error and keeps what was typed', async () => {
    const user = userEvent.setup();
    fileBugReport.mockResolvedValue({ error: 'GitHub is not configured' });
    render(<ReportBugForm />);

    await fillAndSend(user);

    expect(await screen.findByRole('alert')).toHaveTextContent('GitHub is not configured');
    expect(screen.getByLabelText(/^Bug title/)).toHaveValue('Sort resets');
  });

  it('recovers when sending fails outright', async () => {
    const user = userEvent.setup();
    fileBugReport.mockRejectedValue(new Error('offline'));
    render(<ReportBugForm />);

    await fillAndSend(user);

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Try again.');
    expect(screen.getByRole('button', { name: 'Report bug on GitHub' })).toBeEnabled();
  });

  it('shows progress while sending', async () => {
    const user = userEvent.setup();
    fileBugReport.mockReturnValue(new Promise(() => {}));
    render(<ReportBugForm />);

    await fillAndSend(user);

    const button = screen.getByRole('button', { name: 'Filing bug…' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });
});
