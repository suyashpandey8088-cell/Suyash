import { profile } from '../data/profile';
import type { ValidatedContact } from './contact';

const DEFAULT_ENDPOINT = '/api/contact';

export const CONTACT_ENDPOINT =
  ((import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim() ||
    DEFAULT_ENDPOINT) as string;

export type ContactSubmitResult = {
  reference: string;
};

export class ContactError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = 'REQUEST_FAILED') {
    super(message);
    this.name = 'ContactError';
    this.status = status;
    this.code = code;
  }
}

type ApiResponse = {
  ok?: boolean;
  reference?: string;
  error?: string;
  code?: string;
};

function messageForCode(code: string | undefined, fallback: string) {
  switch (code) {
    case 'VALIDATION_ERROR':
      return 'Some of the details could not be accepted. Please check the form and try again.';
    case 'RATE_LIMITED':
      return 'Too many messages from this connection. Please try again later.';
    case 'EMAIL_NOT_CONFIGURED':
      return 'The email service is not configured on this deployment yet. Please use the direct email link below.';
    case 'DELIVERY_FAILED':
      return 'The message could not be delivered. Please try again, or use the direct email link below.';
    case 'INVALID_JSON':
      return 'The message could not be read. Please try again.';
    default:
      return fallback;
  }
}

export async function submitContact(payload: ValidatedContact): Promise<ContactSubmitResult> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 18000);

  let response: Response;
  try {
    response = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ContactError('The request took too long. Please try again.', 0, 'TIMEOUT');
    }
    throw new ContactError('We could not reach the contact service. Please try again.', 0, 'NETWORK');
  } finally {
    window.clearTimeout(timer);
  }

  let data: ApiResponse = {};
  try {
    data = (await response.json()) as ApiResponse;
  } catch {
    data = {};
  }

  if (!response.ok || data.ok === false) {
    const code = data.code ?? (response.status === 429 ? 'RATE_LIMITED' : 'REQUEST_FAILED');
    throw new ContactError(
      messageForCode(code, 'We could not send your message right now. Please try again.'),
      response.status,
      code,
    );
  }

  return { reference: data.reference ?? 'accepted' };
}

export function buildMailto(payload: ValidatedContact, subject?: string) {
  const body = [
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    payload.brand ? `Company / brand: ${payload.brand}` : null,
    `Project type: ${payload.projectType}`,
    payload.budget ? `Budget: ${payload.budget}` : null,
    '',
    payload.message,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  return `mailto:${profile.email}?subject=${encodeURIComponent(
    subject ?? 'Project enquiry',
  )}&body=${encodeURIComponent(body)}`;
}
