import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App Smoke Test', () => {
  it('renders project header and identifier', () => {
    render(<App />);
    expect(screen.getByText('Groww SIP Pulse & Cushion')).toBeInTheDocument();
    expect(screen.getByText(/NL_Groww/i)).toBeInTheDocument();
  });
});
