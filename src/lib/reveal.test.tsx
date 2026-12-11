import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Reveal } from './reveal';

/**
 * The reveal observer only fires for elements that satisfy its threshold. A
 * short block pinned to the very end of the document can never reach a
 * percentage threshold once the page stops scrolling, so it used to stay
 * invisible for good. These tests pin the safety net that catches it.
 */

class SilentObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const onScreen = {
  x: 0, y: 120, top: 120, left: 0, right: 900, bottom: 240, width: 900, height: 120, toJSON: () => ({}),
} as DOMRect;

const belowFold = {
  x: 0, y: 4000, top: 4000, left: 0, right: 900, bottom: 4120, width: 900, height: 120, toJSON: () => ({}),
} as DOMRect;

beforeEach(() => {
  vi.useFakeTimers();
  Object.defineProperty(window, 'IntersectionObserver', { configurable: true, value: SilentObserver });
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(onScreen);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  // @ts-expect-error — remove the stub so the rest of the suite keeps the jsdom default
  delete window.IntersectionObserver;
});

describe('Reveal', () => {
  it('reveals an on-screen element when the observer never fires', () => {
    const { container } = render(
      <Reveal>
        <p>Copy that is already in view</p>
      </Reveal>,
    );
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper).not.toHaveClass('is-in');

    act(() => {
      vi.advanceTimersByTime(2600);
    });

    expect(wrapper).toHaveClass('is-in');
  });

  it('keeps an off-screen element hidden', () => {
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockReturnValue(belowFold);
    const { container } = render(
      <Reveal>
        <p>Copy far below the fold</p>
      </Reveal>,
    );
    const wrapper = container.firstElementChild as HTMLElement;

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(wrapper).not.toHaveClass('is-in');
  });
});
