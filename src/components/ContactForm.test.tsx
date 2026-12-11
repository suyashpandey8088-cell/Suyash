import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactForm } from './ContactForm';
import { ContactError, submitContact } from '../lib/contact-api';

vi.mock('../lib/contact-api', () => ({
  submitContact: vi.fn(),
  ContactError: class ContactError extends Error {
    status: number;
    code: string;
    constructor(message: string, status: number, code: string) {
      super(message);
      this.status = status;
      this.code = code;
    }
  },
}));

const mockedSubmit = vi.mocked(submitContact);

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/Name/), 'Suyash Pandey');
  await user.type(screen.getByLabelText(/Email/), 'hello@example.com');
  await user.type(screen.getByLabelText(/Project description/), 'I would like to discuss a new website for my studio.');
}

describe('ContactForm', () => {
  beforeEach(() => {
    mockedSubmit.mockReset();
  });

  it('shows inline errors and blocks submission when required fields are empty', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.click(screen.getByRole('button', { name: /Send enquiry/ }));

    expect(screen.getByText(/Please enter your name/)).toBeInTheDocument();
    expect(screen.getByText(/Please enter your email address/)).toBeInTheDocument();
    expect(screen.getByText(/at least 10 characters/)).toBeInTheDocument();
    expect(mockedSubmit).not.toHaveBeenCalled();
  });

  it('submits a valid enquiry and shows the confirmation state', async () => {
    mockedSubmit.mockResolvedValue({ reference: 'ref-123' });
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: /Send enquiry/ }));

    expect(await screen.findByText(/Thank you, Suyash/)).toBeInTheDocument();
    expect(screen.getByText(/ref-123/)).toBeInTheDocument();
    expect(mockedSubmit).toHaveBeenCalledTimes(1);
    expect(mockedSubmit.mock.calls[0][0]).toMatchObject({
      name: 'Suyash Pandey',
      email: 'hello@example.com',
      projectType: 'Business Website',
    });
  });

  it('surfaces delivery failures without claiming success', async () => {
    mockedSubmit.mockRejectedValue(new ContactError('The message could not be delivered.', 502, 'DELIVERY_FAILED'));
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: /Send enquiry/ }));

    await waitFor(() => {
      expect(screen.getByText(/The message could not be delivered/)).toBeInTheDocument();
    });
    expect(screen.queryByText(/Thank you/)).not.toBeInTheDocument();
  });
});
