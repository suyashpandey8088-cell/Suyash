export const PROJECT_TYPES = [
  'Business Website',
  'Portfolio Website',
  'Landing Page',
  'E-commerce Website',
  'Interactive Experience',
  'Website Redesign',
  'Something Else',
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

export type ContactFormValues = {
  name: string;
  email: string;
  brand: string;
  projectType: string;
  budget: string;
  message: string;
};

export type ContactField = 'name' | 'email' | 'brand' | 'projectType' | 'budget' | 'message';

export type ContactErrors = Partial<Record<ContactField, string>>;

export type ValidatedContact = {
  name: string;
  email: string;
  brand?: string;
  projectType: string;
  budget?: string;
  message: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

function hasVisibleCharacters(value: string) {
  return /[A-Za-z0-9]/.test(value);
}

export function validateContact(values: ContactFormValues): {
  valid: boolean;
  errors: ContactErrors;
  data: ValidatedContact;
} {
  const errors: ContactErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const brand = values.brand.trim();
  const budget = values.budget.trim();
  const message = values.message.trim();
  const projectType = values.projectType;

  if (name.length < 2 || name.length > 80) {
    errors.name = 'Please enter your name (at least 2 characters).';
  } else if (!hasVisibleCharacters(name)) {
    errors.name = 'Please enter a name with letters or numbers.';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (brand.length > 80) {
    errors.brand = 'Please keep the company or brand name under 80 characters.';
  }

  if (!PROJECT_TYPES.includes(projectType as ProjectType)) {
    errors.projectType = 'Please choose a project type.';
  }

  if (budget.length > 80) {
    errors.budget = 'Please keep the budget range under 80 characters.';
  }

  if (message.length < 10) {
    errors.message = 'Please add a little more detail (at least 10 characters).';
  } else if (message.length > 2000) {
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

export function formatContactForEmail(data: ValidatedContact) {
  const lines = [
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    data.brand ? `Company / brand: ${data.brand}` : null,
    `Project type: ${data.projectType}`,
    data.budget ? `Budget: ${data.budget}` : null,
    '',
    'Message:',
    data.message,
  ].filter((line): line is string => line !== null);

  return lines.join('\n');
}
