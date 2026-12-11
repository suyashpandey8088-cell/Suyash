import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Regression guard for the enquiry form that was reported as missing.
 *
 * The form rendered in the DOM with six fields, but a `html.js`-prefixed rule
 * hid the heading and every field: it carried an element selector, so it won
 * the cascade against the `.is-ready` rule that reveals them (0,3,1 vs 0,3,0).
 * jsdom cannot evaluate this stylesheet, so the shape of the rule is asserted
 * here instead — the hidden state must only exist while the form is *not*
 * ready, which makes the rules mutually exclusive.
 */
const css = readFileSync(join(process.cwd(), 'src/styles/index.css'), 'utf8');

describe('contact form reveal rules', () => {
  it('hides the fields only until the form announces it is ready', () => {
    expect(css).toMatch(/\.contact-form:not\(\.is-ready\) \.contact-form__head\s*,/);
    expect(css).toMatch(/\.contact-form:not\(\.is-ready\) \.field\s*\{/);
    expect(css).toMatch(/\.contact-form\.is-ready \.field\s*\{[^}]*opacity:\s*1/);
  });

  it('does not hide the fields behind a rule that can outrank the reveal rule', () => {
    expect(css).not.toMatch(/html\.js \.contact-form \.contact-form__head/);
    expect(css).not.toMatch(/html\.js \.contact-form \.field\s*\{/);
  });
});
