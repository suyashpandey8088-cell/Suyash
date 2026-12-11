import crypto from 'node:crypto';

export const PROJECT_TYPES = [
  'Business Website',
  'Portfolio Website',
  'Landing Page',
  'E-commerce Website',
  'Interactive Experience',
  'Website Redesign',
  'Something Else',
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/g;

const LIMITS = {
  name: { min: 2, max: 80 },
  email: { max: 254 },
  brand: { max: 80 },
  budget: { max: 80 },
  message: { min: 10, max: 2000 },
};

export function cleanText(value, maxLength = Infinity) {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value)
    .replace(CONTROL_CHARACTERS, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function validateContactPayload(input) {
  const source = input && typeof input === 'object' ? input : {};
  const name = cleanText(source.name, LIMITS.name.max);
  const email = cleanText(source.email, LIMITS.email.max).toLowerCase();
  const brand = cleanText(source.brand, LIMITS.brand.max);
  const budget = cleanText(source.budget, LIMITS.budget.max);
  const message = cleanText(source.message, LIMITS.message.max);
  const projectType = cleanText(source.projectType, 80);
  const errors = {};

  if (name.length < LIMITS.name.min || !/[A-Za-z0-9]/.test(name)) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (email.length > LIMITS.email.max || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (brand.length > LIMITS.brand.max) {
    errors.brand = 'Please keep the company or brand name under 80 characters.';
  }
  if (!PROJECT_TYPES.includes(projectType)) {
    errors.projectType = 'Please choose a valid project type.';
  }
  if (budget.length > LIMITS.budget.max) {
    errors.budget = 'Please keep the budget range under 80 characters.';
  }
  if (message.length < LIMITS.message.min) {
    errors.message = 'Please add a little more detail (at least 10 characters).';
  } else if (message.length > LIMITS.message.max) {
    errors.message = 'Please keep the description under 2,000 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: {
      name,
      email,
      brand: brand || undefined,
      projectType,
      budget: budget || undefined,
      message,
    },
  };
}

export function createRateLimiter({ limit = 5, windowMs = 60 * 60 * 1000 } = {}) {
  const hits = new Map();

  return function allow(key) {
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((timestamp) => now - timestamp < windowMs);
    if (recent.length >= limit) {
      const retryAfter = Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000));
      return { allowed: false, retryAfter };
    }
    recent.push(now);
    hits.set(key, recent);
    return { allowed: true };
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPlainText(data) {
  return [
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    data.brand ? `Company / brand: ${data.brand}` : null,
    `Project type: ${data.projectType}`,
    data.budget ? `Budget: ${data.budget}` : null,
    '',
    'Message:',
    data.message,
  ]
    .filter((line) => line !== null)
    .join('\n');
}

function formatHtml(data) {
  const rows = [
    ['Name', data.name],
    ['Email', data.email],
    ['Company / brand', data.brand],
    ['Project type', data.projectType],
    ['Budget', data.budget],
  ]
    .filter(([, value]) => value)
    .map(
      ([label, value]) =>
        `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`,
    )
    .join('');

  return `
    <div style="font-family:Helvetica,Arial,sans-serif;color:#11110f;line-height:1.6">
      <h2 style="font-size:1.4rem;margin:0 0 0.5rem">New project enquiry</h2>
      <p style="margin:0 0 1.5rem;color:#666">${escapeHtml(data.name)} reached out through the portfolio.</p>
      <table style="border-collapse:collapse;font-size:0.95rem">
        <tbody>${rows}</tbody>
      </table>
      <div style="margin-top:2rem;padding-top:1.5rem;border-top:1px solid #ddd">
        <h3 style="font-size:0.75rem;letter-spacing:0.14em;text-transform:uppercase;margin:0 0 0.5rem">Message</h3>
        <p style="white-space:pre-wrap;margin:0">${escapeHtml(data.message)}</p>
      </div>
    </div>
  `;
}

export async function deliverContact({ data, env = process.env }) {
  const smtpUser = env.GMAIL_SMTP_USER?.trim();
  const smtpPass = env.GMAIL_SMTP_PASS?.trim();
  const webhookUrl = env.CONTACT_WEBHOOK_URL?.trim();
  const from = env.CONTACT_FROM?.trim() || 'Suyash Pandey <suyashpandey8088@gmail.com>';
  const to = env.CONTACT_TO?.trim() || 'suyashpandey8088@gmail.com';

  if (smtpUser && smtpPass) {
    try {
      const module = await import('nodemailer');
      const nodemailer = module.createTransport ? module : module.default;
      const transporter = nodemailer.createTransport({
        host: env.SMTP_HOST?.trim() || 'smtp.gmail.com',
        port: Number(env.SMTP_PORT) || 465,
        secure: true,
        auth: { user: smtpUser, pass: smtpPass },
      });
      await transporter.sendMail({
        from,
        to,
        replyTo: data.email,
        subject: `[Portfolio enquiry] ${data.projectType} — ${data.name}`,
        text: formatPlainText(data),
        html: formatHtml(data),
      });
      return { ok: true, transport: 'smtp' };
    } catch {
      return { ok: false, code: 'DELIVERY_FAILED' };
    }
  }

  if (webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...data,
          receivedAt: new Date().toISOString(),
          source: 'portfolio-contact-form',
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) return { ok: false, code: 'DELIVERY_FAILED' };
      return { ok: true, transport: 'webhook' };
    } catch {
      return { ok: false, code: 'DELIVERY_FAILED' };
    }
  }

  return { ok: false, code: 'EMAIL_NOT_CONFIGURED' };
}

export async function handleContactRequest(
  input,
  { env = process.env, rateLimiter, clientIp = 'unknown' } = {},
) {
  const validation = validateContactPayload(input);
  if (!validation.valid) {
    return {
      status: 400,
      body: { ok: false, code: 'VALIDATION_ERROR', message: 'Please check the form fields.' },
    };
  }

  if (input && typeof input === 'object' && input.website && String(input.website).trim()) {
    return { status: 400, body: { ok: false, code: 'SPAM_DETECTED' } };
  }

  if (rateLimiter) {
    const key = `${clientIp}:${validation.data.email.toLowerCase()}`;
    const result = rateLimiter(key);
    if (!result.allowed) {
      return {
        status: 429,
        body: {
          ok: false,
          code: 'RATE_LIMITED',
          message: 'Too many messages from this connection.',
        },
      };
    }
  }

  const delivery = await deliverContact({ data: validation.data, env });
  if (!delivery.ok) {
    const status = delivery.code === 'EMAIL_NOT_CONFIGURED' ? 503 : 502;
    return {
      status,
      body: {
        ok: false,
        code: delivery.code,
        message:
          delivery.code === 'EMAIL_NOT_CONFIGURED'
            ? 'The email service is not configured on this deployment yet.'
            : 'The message could not be delivered.',
      },
    };
  }

  return {
    status: 200,
    body: { ok: true, reference: crypto.randomUUID() },
  };
}
