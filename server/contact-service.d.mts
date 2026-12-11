export const PROJECT_TYPES: string[];

export interface ContactData {
  name: string;
  email: string;
  brand?: string;
  projectType: string;
  budget?: string;
  message: string;
}

export interface ContactValidation {
  valid: boolean;
  errors: Record<string, string>;
  data: ContactData;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfter?: number;
}

export type RateLimiter = (key: string) => RateLimitResult;

export interface ContactEnv {
  GMAIL_SMTP_USER?: string;
  GMAIL_SMTP_PASS?: string;
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  CONTACT_FROM?: string;
  CONTACT_TO?: string;
  CONTACT_WEBHOOK_URL?: string;
  [key: string]: string | undefined;
}

export function cleanText(value: unknown, maxLength?: number): string;
export function validateContactPayload(input: unknown): ContactValidation;
export function createRateLimiter(options?: { limit?: number; windowMs?: number }): RateLimiter;
export function deliverContact(options: {
  data: ContactData;
  env?: ContactEnv;
}): Promise<{ ok: boolean; transport?: string; code?: string }>;
export function handleContactRequest(
  input: unknown,
  options?: {
    env?: ContactEnv;
    rateLimiter?: RateLimiter;
    clientIp?: string;
  },
): Promise<{ status: number; body: Record<string, unknown> }>;
