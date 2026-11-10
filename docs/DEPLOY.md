# Deployment Guide — Groww SIP Pulse & Cushion (`NL_Groww`)

This guide details how to build, verify, and deploy the **Groww SIP Pulse & Cushion** single-page application (SPA) to **Render** and **Vercel** with full client-side routing support.

---

## 1. Application Architecture & Build Specifications

- **Stack**: Single Vite SPA (React 19, TypeScript strict mode, Tailwind CSS v4, React Router v7).
- **Build Artifact**: `dist/` containing compiled static JavaScript, CSS, HTML, and assets.
- **Client-Side Routing**: All sub-paths (`/metrics`, `/discovery`, `/evidence`, `/research`, `/mvp`, `/deck`) utilize HTML5 PushState routing. Production hosts must rewrite all non-file requests to `/index.html`.
- **Anonymity Guarantee**: Project identifier is `NL_Groww`. Strict zero-author-name policy is enforced across code, titles, and deck blueprints.
- **Zero-Dependency Fallback**: Optional live AI synthesis reads `import.meta.env.VITE_GEMINI_API_KEY`. If no key is set or the network is offline, the app seamlessly falls back to the deterministic domain engine so evaluators never hit an error.

---

## 2. Pre-Deployment Local Verification

Before deploying, run all four verification commands locally. All four must pass with zero errors:

```bash
# 1. TypeScript Strict Typecheck
npm run typecheck

# 2. ESLint Code Quality Check
npm run lint

# 3. Full Vitest Unit & Component Test Suite
npm test

# 4. Production Build Compilation
npm run build
```

Verify that the `dist/` folder contains:
- `dist/index.html`
- `dist/_redirects` (automatically copied from `public/_redirects`)
- `dist/assets/` (bundled JS and CSS)

---

## 3. Option A: Deploying on Render (Static Site)

Render is ideal for static site hosting with instant SSL and automatic git deploys.

### Step-by-Step Instructions:

1. **Log in to Render**: Navigate to [dashboard.render.com](https://dashboard.render.com).
2. **Create New Web Service**: Click **New +** → **Static Site**.
3. **Connect Repository**: Select your GitHub repository (`groww-sip-retention`).
4. **Configure Settings**:
   - **Name**: `groww-sip-retention` (or your preferred slug)
   - **Branch**: `main`
   - **Root Directory**: Leave blank (root of repository)
   - **Build Command**: `npm run build`
   - **Publish Directory**: `dist`
5. **SPA Redirect Rules**:
   - The repository includes `public/_redirects` containing:
     ```
     /* /index.html 200
     ```
   - Vite automatically bundles this into `dist/_redirects`, which Render recognizes automatically.
   - Alternatively, navigate to **Redirects/Rewrites** in the Render dashboard and add:
     - **Type**: `Rewrite`
     - **Source**: `/*`
     - **Destination**: `/index.html`
6. **Environment Variables (Optional)**:
   - Navigate to **Environment**.
   - (Optional) Key: `VITE_GEMINI_API_KEY`, Value: `<Your Google Gemini API Key>`.
   - *Note: If omitted, the deterministic domain engine runs all AI interventions and eval-gate checks automatically with zero downtime.*
7. **Deploy**: Click **Create Static Site**. Render will build and deploy the app in under 2 minutes.

---

## 4. Option B: Deploying on Vercel

Vercel provides edge delivery with native Vite detection.

### Step-by-Step Instructions:

1. **Log in to Vercel**: Navigate to [vercel.com](https://vercel.com).
2. **Add New Project**: Click **Add New...** → **Project**.
3. **Import Git Repository**: Select the `groww-sip-retention` repository.
4. **Project Settings**:
   - **Framework Preset**: `Vite` (automatically detected)
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. **SPA Rewrites**:
   - The repository includes `vercel.json` at the root:
     ```json
     {
       "rewrites": [
         {
           "source": "/(.*)",
           "destination": "/index.html"
         }
       ]
     }
     ```
   - This ensures all deep links (`/mvp`, `/evidence`, `/deck`) resolve directly to `index.html` on direct browser refresh.
6. **Environment Variables (Optional)**:
   - Expand **Environment Variables**.
   - (Optional) Name: `VITE_GEMINI_API_KEY`, Value: `<Your Google Gemini API Key>`.
7. **Deploy**: Click **Deploy**. Vercel will output a live URL (e.g. `https://groww-sip-retention.vercel.app`).

---

## 5. Post-Deployment Verification Checklist for Evaluators

Once deployed to your public URL, verify the following:

- [ ] **Home Route Redirect**: Navigating to `/` redirects cleanly to `/metrics`.
- [ ] **SPA Direct URL Loading**: Refresh the browser while on `/deck` or `/mvp`; verify it does **not** return a 404.
- [ ] **Anonymity Audit**: Header shows `[NL_Groww] SIP Pulse`; footer and metadata contain zero author names or personal handles.
- [ ] **Part 5 MVP Telemetry**: Open `/mvp`, click **Scenario D (Adversarial Prompt)**, and verify that the red **Safe Fallback Card** appears while the Eval Gate flags the violation.
- [ ] **Part 6 Usability Tests**: Open `/deck` and inspect the 3 usability test session logs.
- [ ] **Part 7 Metrics & Guardrails**: Verify the North Star metric (52% → 65%) and zero-tolerance guardrails (0% bypass rate).
- [ ] **Part 8 Risk Matrix**: Verify all 4 risk categories (Behavioral, Technical, Regulatory, Business) and mitigations.
- [ ] **10-Slide Deck Blueprint**: Verify the Pre-Flight Compliance Checker passes all checks, and click **Copy Deck Copy (Markdown)** to export the slide deck.
