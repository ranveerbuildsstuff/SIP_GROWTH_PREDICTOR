import React, { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Activity,
  Compass,
  Menu,
  X,
  ShieldCheck,
  Search,
  FileCheck,
  Users,
  Smartphone,
  Presentation,
  CheckCircle2,
} from 'lucide-react';
import Badge from './Badge';
import Button from './Button';

interface NavItem {
  to: string;
  label: string;
  badge?: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    to: '/discovery',
    label: 'Discovery',
    badge: 'Part 1',
    icon: <Search className="w-4 h-4" />,
  },
  {
    to: '/metrics',
    label: 'Metrics',
    badge: 'Part 2',
    icon: <Activity className="w-4 h-4" />,
  },
  {
    to: '/evidence',
    label: 'Evidence',
    badge: 'Deliverable',
    icon: <FileCheck className="w-4 h-4" />,
  },
  {
    to: '/research',
    label: 'Research',
    badge: 'Part 3-4',
    icon: <Users className="w-4 h-4" />,
  },
  {
    to: '/mvp',
    label: 'Cushion MVP',
    badge: 'Part 5',
    icon: <Smartphone className="w-4 h-4" />,
  },
  {
    to: '/deck',
    label: 'Deck & Risks',
    badge: 'Part 6-8',
    icon: <Presentation className="w-4 h-4" />,
  },
];

export const Layout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-sans antialiased selection:bg-[#E6F7F2] selection:text-[#064E3B]">
      {/* Top Telemetry Ticker Strip */}
      <header className="bg-[#0F172A] text-slate-200 border-b border-[#1E293B] text-[11px] font-mono py-1 px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3 overflow-x-auto whitespace-nowrap">
          <span className="flex items-center gap-1.5 text-teal-400 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
            [SYSTEM: ACTIVE]
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-300">
            NORTH STAR: 12-Month First-Time SIP Continuation (52% → 65%)
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-400">AMFI EDUCATIONAL COMPLIANCE: 100% NON-ADVISORY</span>
        </div>
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <Badge variant="telemetry" icon={<ShieldCheck className="w-3 h-3 text-teal-400" />}>
            EVAL GATE ENGINE
          </Badge>
        </div>
      </header>

      {/* Main Navbar */}
      <nav
        aria-label="Main Navigation"
        className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200 shadow-2xs"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          {/* Anonymous Logo Branding */}
          <div className="flex items-center gap-3">
            <NavLink
              to="/metrics"
              className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A37A] rounded p-1"
              aria-label="Groww SIP Pulse Home"
            >
              <div className="w-8 h-8 rounded-lg bg-[#00A37A] text-white flex items-center justify-center font-mono font-bold text-sm tracking-tight shadow-2xs group-hover:bg-[#008765] transition-colors">
                GP
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-xs font-semibold text-slate-500">[NL_Groww]</span>
                  <span className="font-bold text-sm tracking-tight text-slate-900">
                    SIP Pulse &amp; Cushion
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 font-medium">
                  Retention Discovery &amp; Eval-Gated MVP
                </span>
              </div>
            </NavLink>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname.startsWith(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium transition-all select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A37A] ${
                    isActive
                      ? 'bg-[#E6F7F2] text-[#064E3B] font-semibold border border-[#A7F3D0]'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`text-[9px] font-mono px-1 py-0.2 rounded ${
                        isActive
                          ? 'bg-[#00A37A] text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>

          {/* Right Action: Quick Guide Modal Trigger */}
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              iconLeft={<Compass className="w-3.5 h-3.5 text-[#0072B2]" />}
              onClick={() => setGuideModalOpen(true)}
              aria-label="Open Fellowship Quick Guide"
              className="text-xs"
            >
              <span className="hidden sm:inline">Fellowship </span>Guide
            </Button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A37A]"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1 shadow-lg">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname.startsWith(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between min-h-[44px] px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E6F7F2] text-[#064E3B] font-semibold border border-[#A7F3D0]'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        )}
      </nav>

      {/* Main Page Outlet */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>

      {/* Institutional Anonymous Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white text-slate-600 py-6 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <span className="font-mono font-semibold text-slate-800">[PROJECT: NL_Groww]</span>
            <span className="hidden sm:inline text-slate-300">•</span>
            <span>Educational PM Sandbox for First-Time SIP Retention</span>
            <span className="hidden sm:inline text-slate-300">•</span>
            <span className="text-slate-500">SEBI / AMFI Non-Advisory Guidelines Compliant</span>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <Badge variant="teal">BRAND TEAL #00A37A</Badge>
            <Badge variant="blue">ANALYTICS #0072B2</Badge>
            <Badge variant="amber">CAUTION #D97706</Badge>
            <Badge variant="crimson">FALLBACK #BE123C</Badge>
          </div>
        </div>
      </footer>

      {/* Quick Guide Modal */}
      {guideModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in"
        >
          <div className="bg-white rounded-xl max-w-2xl w-full border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#0072B2]" />
                <h2 id="guide-modal-title" className="text-base font-bold text-slate-900 tracking-tight">
                  Fellowship Project Navigator: Groww SIP Pulse &amp; Cushion
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setGuideModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A37A]"
                aria-label="Close guide modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-xs text-slate-700 leading-relaxed">
              <div className="p-3 rounded-lg bg-[#E6F7F2] border border-[#A7F3D0] space-y-1">
                <p className="font-semibold text-[#064E3B] text-sm">
                  Core Problem Solved (Non-Market-Crash Framing)
                </p>
                <p className="text-[#064E3B]/90">
                  First-time young salaried investors start SIPs in Month 1 with optimism, but continuation breaks down between Months 2 and 6 due to month-end bank NACH bounce fears (₹295–₹590 penalty) and early flatline returns (+₹38 on ₹6,000) coupled with binary Pause/Cancel buttons that turn temporary pauses into 12-month lapses.
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-slate-900 text-xs tracking-wide uppercase font-mono">
                  5 Integrated Modules:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2.5 rounded border border-slate-200 bg-slate-50 space-y-1">
                    <span className="font-bold text-slate-900">1. Discovery (`/discovery`)</span>
                    <p className="text-slate-600">
                      70 grounded reviews across 5 sources, 9 core prompts, and quantified Opportunity Scores.
                    </p>
                  </div>
                  <div className="p-2.5 rounded border border-slate-200 bg-slate-50 space-y-1">
                    <span className="font-bold text-slate-900">2. Metrics (`/metrics`)</span>
                    <p className="text-slate-600">
                      Full decomposition tree of 12-Month First-Time SIP Continuation into outcomes, behaviors &amp; levers.
                    </p>
                  </div>
                  <div className="p-2.5 rounded border border-slate-200 bg-slate-50 space-y-1">
                    <span className="font-bold text-slate-900">3. Evidence (`/evidence`)</span>
                    <p className="text-slate-600">
                      Auditable 20-item Golden Set benchmark (90.0% agreement) + 3 rejected/corrected AI cases.
                    </p>
                  </div>
                  <div className="p-2.5 rounded border border-slate-200 bg-slate-50 space-y-1">
                    <span className="font-bold text-slate-900">4. Research (`/research`)</span>
                    <p className="text-slate-600">
                      6 primary user interviews, validation vs challenge matrix, and problem definition evolution.
                    </p>
                  </div>
                  <div className="p-2.5 rounded border border-slate-200 bg-slate-50 space-y-1 sm:col-span-2">
                    <span className="font-bold text-slate-900">5. Cushion MVP (`/mvp`)</span>
                    <p className="text-slate-600">
                      Interactive Groww Manage-SIP flow with ₹100 Keep-Alive Micro-SIP, Payday Auto-Shift, and live Eval-Gate telemetry inspector.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 space-y-1 text-amber-900">
                <p className="font-semibold text-xs flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-700" />
                  Strict Fellowship Guardrails Enforced:
                </p>
                <ul className="list-disc list-inside space-y-0.5 text-[11px] text-amber-800">
                  <li>Zero fund/scheme/stock recommendations or rankings.</li>
                  <li>Zero FOMO, loss-aversion guilt, or urgency countdowns.</li>
                  <li>100% Non-advisory educational cash-flow planning.</li>
                  <li>Strictly anonymous creator identity (`[NL_Groww]`).</li>
                  <li>Color-blind safe Okabe-Ito palette with explicit stamp badges.</li>
                </ul>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <span className="text-[11px] font-mono text-slate-500">
                Version 1.0 • Slice 3 Shell Ready
              </span>
              <Button size="sm" onClick={() => setGuideModalOpen(false)}>
                Got it, explore app
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
