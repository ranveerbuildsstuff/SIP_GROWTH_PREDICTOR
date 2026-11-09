# AGENTS.md — Engineering Rules

## Read order and file map
SPEC.md (what & rules) -> AGENTS.md (how) -> DESIGN.md (look & feel) -> TASKS.md (what this slice contains) -> PROGRESS.md (what exists, decisions).

## Stack
- Single Vite app (NOT a monorepo): React + TypeScript (strict) + Tailwind CSS + React Router (`react-router-dom`).
- Tests: Vitest + React Testing Library + `@testing-library/jest-dom` + `jsdom`.
- Lint/format: ESLint + Prettier.
- Validation: `zod`.
- Icons & Fonts (added in Slice 3 when UI shell starts): `lucide-react`, `@fontsource/inter`, `@fontsource/jetbrains-mono`.
- Dependencies are added ONLY in the slice that needs them. No other new dependency without asking me.
- Must work on Windows PowerShell. No bash-only scripts. npm only.

## Folder layout
`src/domain` (pure types and logic; imports only `zod`) · `src/data` (validated datasets & fixtures) · `src/services` (AI synthesis & eval-gated runner) · `src/ui` (reusable components) · `src/pages` (route views) · `src/lib` (utilities) · `tests/fixtures` (synthetic/anonymized test fixtures with a README).
Dependency direction: `pages/ui -> services/data -> domain`. Never the reverse.

## Rules
- Zod schemas in `src/domain/schemas.ts` are the ONLY definition of data shapes. No hand-written duplicate interfaces.
- All business logic (opportunity scoring, golden set benchmarking, eval gate checking, SIP cushion math, validation) lives in pure functions in `src/domain` with unit tests. UI components only call them.
- **Eval Gate Enforcement**: The MVP UI never renders an ungated AI string. Every response must pass through `runGatedCushionCoach` / `evaluateCoachResponse`.
- **Strict Anonymity**: Never put the developer's name, username, or email in `package.json` author fields, HTML titles, headers, or footers.
- **No Hardcoded Secrets**: Never commit API keys or `.env` files. Optional live Gemini calls in Slice 7 read from `import.meta.env.VITE_GEMINI_API_KEY` or an in-memory session input, and seamlessly fall back to the deterministic domain engine when no key is set so mentors testing the public URL never hit an API error.
- Never `console.log` user input or evaluation prompts in production code.
- Errors shown to users are plain language with a clear next step, never raw Zod error objects or stack traces.
- Mobile-first & desktop-ready: works cleanly from 360px mobile viewports up to 1440px mentor monitors; touch targets >= 44px; keyboard accessible; visible focus rings.
- Every slice ships Vitest tests for the logic it adds.
- Keep `SPEC.md` as the single source of truth. When behaviour changes, update `SPEC.md` in the same slice and note it in `PROGRESS.md`.

## Per-slice process
(1) Read `SPEC.md`, `AGENTS.md`, `DESIGN.md`, `TASKS.md` and `PROGRESS.md`.
(2) Post a plan (max 10 lines: files to touch + any ambiguity); if something is ambiguous ask, otherwise proceed.
(3) Touch nothing outside the slice scope.
(4) At the end run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` (all four must pass), update `PROGRESS.md` and tick `TASKS.md`, then `git commit -m "Slice N: <title>"` (`git init` if needed).
(5) Reply with: summary, files created/changed, test count, and a manual test checklist (max 8 items).
(6) STOP and wait for me.
If a ticket contradicts `SPEC.md`, the ticket wins: update `SPEC.md` and list what changed under "Decisions & deviations" in `PROGRESS.md`.
