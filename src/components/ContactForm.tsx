import { useEffect, useRef, useState } from 'react';
import { profile } from '../data/profile';
import {
  PROJECT_TYPES,
  type ContactErrors,
  type ContactFormValues,
  validateContact,
} from '../lib/contact';
import { ContactError, submitContact } from '../lib/contact-api';
import { Check, ArrowUpRight } from './icons';

type Status = {
  kind: 'idle' | 'success' | 'error';
  message: string;
  code?: string;
};

const initialValues: ContactFormValues = {
  name: '',
  email: '',
  brand: '',
  projectType: PROJECT_TYPES[0],
  budget: '',
  message: '',
};

const fieldLabels: Array<keyof ContactFormValues> = [
  'name',
  'email',
  'brand',
  'projectType',
  'budget',
  'message',
];

export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(initialValues);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState('');
  const [website, setWebsite] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    formRef.current?.classList.add('is-ready');
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('type');
    if (requested && PROJECT_TYPES.includes(requested as (typeof PROJECT_TYPES)[number])) {
      setValues((current) => ({ ...current, projectType: requested }));
    }
  }, []);

  const clearFieldError = (field: keyof ContactFormValues) => {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    if (status.kind === 'error') setStatus({ kind: 'idle', message: '' });
  };

  const handleChange = (field: keyof ContactFormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    clearFieldError(field);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    if (website.trim()) {
      setStatus({ kind: 'error', message: 'Please complete the form fields.' });
      return;
    }

    const result = validateContact(values);
    if (!result.valid) {
      setErrors(result.errors);
      setStatus({ kind: 'error', message: 'Please check the highlighted fields.' });
      const firstField = fieldLabels.find((field) => result.errors[field]);
      if (firstField) document.getElementById(firstField)?.focus();
      return;
    }

    setErrors({});
    setStatus({ kind: 'idle', message: '' });
    setSubmitting(true);

    try {
      const response = await submitContact(result.data);
      setReference(response.reference);
      setStatus({ kind: 'success', message: 'Your message has been sent.' });
    } catch (error) {
      const message =
        error instanceof ContactError
          ? error.message
          : 'We could not send your message right now. Please try again.';
      setStatus({
        kind: 'error',
        message,
        code: error instanceof ContactError ? error.code : undefined,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setValues(initialValues);
    setErrors({});
    setStatus({ kind: 'idle', message: '' });
    setReference('');
    setWebsite('');
    window.setTimeout(() => nameRef.current?.focus(), 30);
  };

  if (reference) {
    return (
      <div className="form-success" role="status" aria-live="polite">
        <span className="form-success__icon">
          <Check size={24} />
        </span>
        <p className="eyebrow">Message sent</p>
        <h3>Thank you, {values.name.split(' ')[0]}.</h3>
        <p>
          Your enquiry has been delivered. I&rsquo;ll review the project details and reply to
          you by email.
        </p>
        <p className="form-success__reference mono-label">Reference / {reference}</p>
        <button type="button" className="btn btn--ghost btn--on-paper" onClick={reset}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} className="contact-form" onSubmit={handleSubmit} noValidate aria-busy={submitting}>
      <div className="contact-form__head">
        <p className="eyebrow">Project enquiry</p>
        <h3>Tell me about the work.</h3>
        <p>
          A few details are enough to start a conversation. No obligation, no automated follow-up
          sequence.
        </p>
      </div>

      {status.kind === 'error' ? (
        <div className="form-alert" role="alert">
          <span className="form-alert__mark" aria-hidden="true" />
          <div>
            <p>{status.message}</p>
            {status.code === 'EMAIL_NOT_CONFIGURED' ? (
              <a href={`mailto:${profile.email}?subject=Project%20enquiry`}>
                Email me directly instead
              </a>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="form-grid">
        <div className={`field field--full ${errors.name ? 'has-error' : ''}`}>
          <label htmlFor="name">Name <span aria-hidden="true">*</span></label>
          <input
            ref={nameRef}
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={(event) => handleChange('name', event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'name-error' : undefined}
            placeholder="Your name"
          />
          {errors.name ? <span className="field__error" id="name-error">{errors.name}</span> : null}
        </div>

        <div className={`field field--full ${errors.email ? 'has-error' : ''}`}>
          <label htmlFor="email">Email <span aria-hidden="true">*</span></label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => handleChange('email', event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            placeholder="you@company.com"
          />
          {errors.email ? <span className="field__error" id="email-error">{errors.email}</span> : null}
        </div>

        <div className={`field ${errors.brand ? 'has-error' : ''}`}>
          <label htmlFor="brand">
            Company / brand <span className="field__optional">(optional)</span>
          </label>
          <input
            id="brand"
            name="brand"
            type="text"
            autoComplete="organization"
            value={values.brand}
            onChange={(event) => handleChange('brand', event.target.value)}
            aria-invalid={Boolean(errors.brand)}
            aria-describedby={errors.brand ? 'brand-error' : undefined}
            placeholder="Who is the site for?"
          />
          {errors.brand ? <span className="field__error" id="brand-error">{errors.brand}</span> : null}
        </div>

        <div className={`field ${errors.projectType ? 'has-error' : ''}`}>
          <label htmlFor="projectType">Project type</label>
          <div className="select-wrap">
            <select
              id="projectType"
              name="projectType"
              value={values.projectType}
              onChange={(event) => handleChange('projectType', event.target.value)}
              aria-invalid={Boolean(errors.projectType)}
              aria-describedby={errors.projectType ? 'projectType-error' : undefined}
            >
              {PROJECT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <span className="select-wrap__arrow" aria-hidden="true">
              <ArrowUpRight size={13} />
            </span>
          </div>
          {errors.projectType ? (
            <span className="field__error" id="projectType-error">
              {errors.projectType}
            </span>
          ) : null}
        </div>

        <div className={`field field--full ${errors.budget ? 'has-error' : ''}`}>
          <label htmlFor="budget">
            Estimated budget <span className="field__optional">(optional)</span>
          </label>
          <input
            id="budget"
            name="budget"
            type="text"
            value={values.budget}
            onChange={(event) => handleChange('budget', event.target.value)}
            aria-invalid={Boolean(errors.budget)}
            aria-describedby={errors.budget ? 'budget-error' : undefined}
            placeholder="e.g. ₹75,000 – ₹1,50,000"
          />
          {errors.budget ? <span className="field__error" id="budget-error">{errors.budget}</span> : null}
        </div>

        <div className={`field field--full ${errors.message ? 'has-error' : ''}`}>
          <label htmlFor="message">
            Project description <span aria-hidden="true">*</span>
          </label>
          <textarea
            id="message"
            name="message"
            rows={6}
            value={values.message}
            onChange={(event) => handleChange('message', event.target.value)}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'message-error' : 'message-count'}
            placeholder="What are you building, who is it for, and what does success look like?"
          />
          <span className="field__meta" id="message-count">
            {values.message.length.toString().padStart(2, '0')} / 2000
          </span>
          {errors.message ? <span className="field__error" id="message-error">{errors.message}</span> : null}
        </div>
      </div>

      <div className="form-submit">
        <button className="btn btn--acid" type="submit" disabled={submitting}>
          <span className="btn__inner">
            {submitting ? 'Sending…' : 'Send enquiry'}
            {!submitting ? <ArrowUpRight size={18} /> : null}
          </span>
        </button>
        <p>Your details are used only to respond to this enquiry.</p>
      </div>

      <input
        className="form-honeypot"
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(event) => setWebsite(event.target.value)}
      />
    </form>
  );
}
