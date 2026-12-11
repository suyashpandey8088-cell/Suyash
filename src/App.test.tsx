import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import App from './App';

vi.mock('./components/three/HeroSculpture', () => ({
  default: () => <div data-testid="hero-sculpture" />,
}));

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

describe('Portfolio application', () => {
  it('renders the full page without runtime errors', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/I build digital/);
    expect(screen.getByRole('heading', { level: 2, name: /Not just websites/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /What I can build/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Work with/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /A process/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /The tools/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Built with/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Have an idea/ })).toBeInTheDocument();
    expect(await screen.findByTestId('hero-sculpture')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore my work/ })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Start a project/ }).length).toBeGreaterThan(0);
  });
});
