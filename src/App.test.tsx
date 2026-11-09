import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App Smoke Test', () => {
  it('renders project header and identifier', () => {
    render(<App />);
    expect(screen.getByText(/SIP Pulse & Cushion/i)).toBeInTheDocument();
    expect(screen.getAllByText(/NL_Groww/i).length).toBeGreaterThan(0);
  });

  it('auto-redirects to /metrics and renders North Star metric', () => {
    render(<App />);
    expect(
      screen.getAllByText('12-Month First-Time SIP Continuation Rate').length,
    ).toBeGreaterThan(0);
    expect(screen.getByText('52.0%')).toBeInTheDocument();
    expect(screen.getByText('65.0%')).toBeInTheDocument();
  });
});
