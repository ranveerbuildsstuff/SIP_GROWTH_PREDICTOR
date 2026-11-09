# DESIGN.md — Look & Feel

All UI slices must follow this design guide.

## Goal
Calm, high-trust institutional fintech workspace combining Groww's clean consumer aesthetic with an analytical PM workbench. Must NOT look like a generic AI-generated template.

## Color-Blind Safe Palette (Strictly Required by Grading Guidelines)
- Surface light mode default with dark slate telemetry panels:
  - Background: `#F8FAFC`, Card Surface: `#FFFFFF`, Border: `#E2E8F0`, Text Primary: `#0F172A`, Text Muted: `#475569`.
  - Telemetry / Inspector Dark Surface: `#0F172A`, Border: `#1E293B`, Text: `#F1F5F9`.
- Color-blind safe semantic accents (Okabe-Ito aligned, always paired with explicit text labels + icons, never color alone):
  - Primary Brand Teal: `#00A37A` (dark text `#064E3B` on light teal `#E6F7F2` badges).
  - Analytical Blue: `#0072B2` (light badge `#E0F2FE`, text `#075985`).
  - Caution Amber: `#D97706` (light badge `#FEF3C7`, text `#92400E`).
  - Safe Fallback / Blocked Berry-Crimson: `#BE123C` (light badge `#FFE4E6`, text `#881337`).

## Typography
`Inter` for UI copy and tables; `JetBrains Mono` for rupee math, metric scores, eval-gate stamps, and golden-set agreement rates. Tight scale (`12/14/16/20/28`). Thin `1px` borders, `8px` radius.

## Motif
Monospace "stamp" badges (`[EVAL GATE: PASSED]`, `[SAFE FALLBACK TRIGGERED]`, `[GOLDEN SET: 90% MATCH]`) for verification transparency.

## Forbidden
Purple/blue neon gradients, glassmorphism, emoji as icons, stock illustrations, FOMO red countdowns, unlabelled red/green status dots.

## Reusable Components (`src/ui`, built in Slice 3)
`Button`, `Card`, `Badge`, `Tabs`, `Select`, `Input`, `Textarea`, `EvalGateBanner`, `EmptyState`.

## Copy Tone
Objective, empathetic, transparent, zero hype, explicitly non-advisory.
