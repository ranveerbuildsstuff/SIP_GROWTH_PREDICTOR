import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Layout from '../Layout';

describe('Layout App Shell', () => {
  const renderLayout = (initialRoute = '/metrics') => {
    return render(
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route path="discovery" element={<div>Discovery Page</div>} />
            <Route path="metrics" element={<div>Metrics Page</div>} />
            <Route path="evidence" element={<div>Evidence Page</div>} />
            <Route path="research" element={<div>Research Page</div>} />
            <Route path="mvp" element={<div>MVP Page</div>} />
            <Route path="deck" element={<div>Deck Page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
  };

  it('renders the anonymous [NL_Groww] logo and title', () => {
    renderLayout();
    expect(screen.getByText('[NL_Groww]')).toBeInTheDocument();
    expect(screen.getByText('SIP Pulse & Cushion')).toBeInTheDocument();
  });

  it('renders all 6 required top navigation items', () => {
    renderLayout();
    expect(screen.getByRole('link', { name: /discovery/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /metrics/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /evidence/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /research/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /cushion mvp/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /deck & risks/i })).toBeInTheDocument();
  });

  it('opens and closes the fellowship quick guide modal', async () => {
    const user = userEvent.setup();
    renderLayout();

    const guideBtn = screen.getByRole('button', { name: /fellowship quick guide/i });
    expect(guideBtn).toBeInTheDocument();

    await user.click(guideBtn);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByText(/Fellowship Project Navigator: Groww SIP Pulse & Cushion/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Core Problem Solved/i)).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: /got it, explore app/i });
    await user.click(closeBtn);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('strictly adheres to anonymity (no creator name or personal identifiers)', () => {
    const { container } = renderLayout();
    const htmlContent = container.innerHTML.toLowerCase();

    // Verify common personal identifiers are absent
    expect(htmlContent).not.toContain('ranveer');
    expect(htmlContent).not.toContain('thakur');
    expect(htmlContent).not.toContain('@gmail.com');
    expect(htmlContent).not.toContain('github.com/');
  });

  it('renders the telemetry ticker and AMFI educational note', () => {
    renderLayout();
    expect(screen.getByText(/NORTH STAR: 12-Month First-Time SIP Continuation/i)).toBeInTheDocument();
    expect(screen.getByText(/AMFI EDUCATIONAL COMPLIANCE: 100% NON-ADVISORY/i)).toBeInTheDocument();
  });

  it('enforces >= 44px mobile touch targets on hamburger button and drawer links', async () => {
    const user = userEvent.setup();
    renderLayout();

    const menuToggle = screen.getByRole('button', { name: /toggle navigation menu/i });
    expect(menuToggle).toHaveClass('min-w-[44px]');
    expect(menuToggle).toHaveClass('min-h-[44px]');

    // Open mobile menu drawer
    await user.click(menuToggle);

    const drawerLinks = screen.getAllByRole('link', { name: /discovery/i });
    // Find the one in the mobile drawer (has min-h-[44px])
    const mobileLink = drawerLinks.find((el) => el.classList.contains('min-h-[44px]'));
    expect(mobileLink).toBeDefined();
    expect(mobileLink).toHaveClass('py-3');
  });
});
