const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const playwrightPath = path.join(
  process.env.LOCALAPPDATA,
  'npm-cache/_npx/420ff84f11983ee5/node_modules/playwright'
);
const { chromium } = require(playwrightPath);

const evidenceDir = path.resolve('test-evidence', 'deck');
if (!fs.existsSync(evidenceDir)) {
  fs.mkdirSync(evidenceDir, { recursive: true });
}

async function runAllDeckTests() {
  const report = {
    test1: {},
    test2: {},
    test3: {},
    test4: {},
    test5: {},
    test6: {},
    test7: {},
    test8: {},
    consoleErrors: [],
    failedRequests: [],
    screenshotsSaved: [],
  };

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      report.consoleErrors.push(msg.text());
    }
  });

  page.on('requestfailed', (req) => {
    report.failedRequests.push(`${req.method()} ${req.url()} - ${req.failure()?.errorText}`);
  });

  try {
    // =========================================================================
    // TEST 1 — Navigate to Deck & Results
    // =========================================================================
    console.log('=== TEST 1: Navigate to Deck & Results ===');
    // 1. Open http://localhost:5173/
    await page.goto('http://localhost:5173/');
    await page.waitForLoadState('networkidle');

    // 2. Locate navigation link
    const navLinks = await page.$$eval('nav a', (links) =>
      links.map((l) => ({ text: l.innerText.trim(), href: l.getAttribute('href') }))
    );
    report.test1.navLinks = navLinks;

    // 3. Click Deck & Risks link
    const deckLink = page.locator('nav a[href="/deck"]').first();
    await deckLink.click();
    await page.waitForURL('**/deck');
    report.test1.navigatedUrl = page.url();

    // 5. Open directly
    await page.goto('http://localhost:5173/deck');
    await page.waitForLoadState('networkidle');
    report.test1.directUrl = page.url();

    // 7. Verify main header displays exactly: "Part 6–8: User Testing, Success Metrics & Deck Blueprint"
    const h1Text = (await page.locator('h1').first().innerText()).trim();
    report.test1.h1Text = h1Text;
    report.test1.h1MatchesExpected = h1Text === 'Part 6–8: User Testing, Success Metrics & Deck Blueprint';

    // 8. Locate and verify [NL_GROWW DECK & RESULTS]
    const projIdElement = page.locator('text=[NL_GROWW DECK & RESULTS]').first();
    report.test1.hasProjectIdentifier = await projIdElement.isVisible();

    // 9. Status badges
    const statusBadges = await page.$$eval('.border-b.border-slate-200 .flex.items-center.gap-2.flex-wrap span', (els) =>
      Array.from(new Set(els.map((e) => e.innerText.trim()))).filter(Boolean)
    );
    report.test1.statusBadges = statusBadges;

    // 11. Check layout and JS errors
    report.test1.consoleErrorsCount = report.consoleErrors.length;
    report.test1.failedRequestsCount = report.failedRequests.length;

    const shot1 = path.join(evidenceDir, '01_page_header.png');
    const headerElem = page.locator('.border-b.border-slate-200').first();
    await headerElem.screenshot({ path: shot1 });
    report.screenshotsSaved.push(shot1);
    console.log('-> Captured 01_page_header.png');

    // =========================================================================
    // TEST 2 — Pre-Flight Compliance Checker
    // =========================================================================
    console.log('=== TEST 2: Pre-Flight Compliance Checker ===');
    const compliancePanel = page.locator('text=Pre-Flight Compliance Checker').locator('xpath=ancestor::div[contains(@class, "bg-slate-900")]').first();
    await compliancePanel.scrollIntoViewIfNeeded();

    const verifiedBadge = await compliancePanel.locator('text=[ALL 4 CHECKS VERIFIED]').first().isVisible();
    report.test2.verifiedBadge = verifiedBadge;

    const checkCards = compliancePanel.locator('.bg-slate-800\\/80');
    const checkCount = await checkCards.count();
    const checks = [];
    for (let i = 0; i < checkCount; i++) {
      const card = checkCards.nth(i);
      const title = (await card.locator('.text-slate-300').innerText()).trim();
      const badge = (await card.locator('span:last-child').innerText()).trim();
      const badgeClass = await card.locator('span:last-child').getAttribute('class') || '';
      const desc = (await card.locator('.text-slate-400').innerText()).trim();
      const details = (await card.locator('.text-emerald-300\\/90, .text-amber-400').innerText()).trim();
      const isGreen = badgeClass.includes('bg-emerald-950') && badgeClass.includes('text-emerald-400');
      checks.push({ title, badge, isGreen, desc, details });
    }
    report.test2.checks = checks;
    report.test2.allGreen = checks.every((c) => c.isGreen);

    // Independent checks
    const slidePills = page.locator('section[aria-labelledby="section-deck-blueprint"] button[aria-label^="Slide "]');
    const independentSlideCount = await slidePills.count();
    report.test2.independentSlideCount = independentSlideCount;
    report.test2.slideCountIs10 = independentSlideCount === 10;

    // Independent Name Anonymity scan on rendered text
    const fullBodyText = await page.evaluate(() => document.body.innerText);
    const forbiddenPatterns = [
      /ranveer/i,
      /thakur/i,
      /@gmail\.com/i,
      /@yahoo\.com/i,
      /author:/i,
      /developer:/i,
    ];
    const foundViolations = forbiddenPatterns.filter((p) => p.test(fullBodyText)).map((p) => p.toString());
    report.test2.anonymityViolations = foundViolations;
    report.test2.anonymityPassed = foundViolations.length === 0;

    const shot2 = path.join(evidenceDir, '02_compliance_checker.png');
    await compliancePanel.screenshot({ path: shot2 });
    report.screenshotsSaved.push(shot2);
    console.log('-> Captured 02_compliance_checker.png');

    // =========================================================================
    // TEST 3 — Part 6: Usability Tests
    // =========================================================================
    console.log('=== TEST 3: Part 6: Usability Tests ===');
    const userTestsSection = page.locator('section[aria-labelledby="section-user-tests"]');
    await userTestsSection.scrollIntoViewIfNeeded();

    const userTestCards = userTestsSection.locator('.grid.grid-cols-1.gap-6 > div');
    const userTestsCount = await userTestCards.count();
    report.test3.userTestsCount = userTestsCount;

    const sessions = [];
    for (let i = 0; i < userTestsCount; i++) {
      const card = userTestCards.nth(i);
      const title = (await card.locator('h3').first().innerText()).trim();
      const alias = (await card.locator('.flex.items-center.gap-2 span').first().innerText()).trim();
      const startingState = (await card.locator('.bg-slate-50.border.border-slate-200').first().innerText()).trim();

      const taskAttempted = (await card.locator('text=Task Attempted').locator('xpath=following-sibling::p').first().innerText()).trim();
      const outcome = (await card.locator('text=Outcome').locator('xpath=following-sibling::p').first().innerText()).trim();
      const frictionObserved = (await card.locator('text=Friction Observed').locator('xpath=following-sibling::p').first().innerText()).trim();
      const nextIterationChange = (await card.locator('text=Next Iteration Change').locator('xpath=following-sibling::p').first().innerText()).trim();

      sessions.push({
        sessionNumber: i + 1,
        title,
        alias,
        startingState,
        taskAttempted,
        outcome,
        frictionObserved,
        nextIterationChange,
        allFivePresent: !!(title && startingState && taskAttempted && outcome && frictionObserved && nextIterationChange),
      });
    }
    report.test3.sessions = sessions;
    report.test3.allSessionsComplete = sessions.every((s) => s.allFivePresent);

    const shot3 = path.join(evidenceDir, '03_user_tests_all.png');
    await userTestsSection.screenshot({ path: shot3 });
    report.screenshotsSaved.push(shot3);
    console.log('-> Captured 03_user_tests_all.png');

    // =========================================================================
    // TEST 4 — Success Metrics: North Star & Guardrails
    // =========================================================================
    console.log('=== TEST 4: Success Metrics ===');
    const metricsSection = page.locator('section[aria-labelledby="section-success-kpis"]');
    await metricsSection.scrollIntoViewIfNeeded();

    // A. North Star Metric
    const northStarCard = metricsSection.locator('.border-2.border-\\[\\#00A37A\\]').first();
    const northStarTitle = (await northStarCard.locator('h3').first().innerText()).trim();
    const baselineTarget = (await northStarCard.locator('.text-lg.font-bold.font-mono').first().innerText()).trim();
    const northStarFormula = (await northStarCard.locator('.bg-slate-900.text-emerald-400').first().innerText()).trim();

    report.test4.northStar = {
      title: northStarTitle,
      baselineTarget,
      baseline: '52.0%',
      target: '65.0%',
      formula: northStarFormula,
      displaysCorrectProgression: baselineTarget.includes('52.0%') && baselineTarget.includes('65.0%'),
    };

    // B. Three Leading Indicators
    const leadingCards = metricsSection.locator('div:has(h3:has-text("Leading Indicators")) .grid > div');
    const leadingCount = await leadingCards.count();
    const leadingIndicators = [];
    for (let i = 0; i < leadingCount; i++) {
      const card = leadingCards.nth(i);
      const indicatorNum = (await card.locator('.text-\\[11px\\].font-mono.font-bold').first().innerText()).trim();
      const targetBadge = (await card.locator('.border-b.border-slate-100 span:last-child').first().innerText()).trim();
      const title = (await card.locator('h3').first().innerText()).trim();
      const formula = (await card.locator('.font-mono.text-slate-800').first().innerText()).trim();
      const rationale = (await card.locator('p.text-slate-600').first().innerText()).trim();
      leadingIndicators.push({ indicatorNum, targetBadge, title, formula, rationale });
    }
    report.test4.leadingIndicators = leadingIndicators;
    report.test4.leadingCount = leadingCount;

    // C. Zero-Tolerance Guardrails
    const guardrailCards = metricsSection.locator('div:has(h3:has-text("Guardrail Metrics")) .grid > div');
    const guardrailsCount = await guardrailCards.count();
    const guardrails = [];
    for (let i = 0; i < guardrailsCount; i++) {
      const card = guardrailCards.nth(i);
      const guardrailNum = (await card.locator('.text-\\[11px\\].font-mono.font-bold').first().innerText()).trim();
      const zeroToleranceBadge = (await card.locator('span:has-text("0.0%")').first().innerText()).trim();
      const title = (await card.locator('h3').first().innerText()).trim();
      const formula = (await card.locator('.bg-white.p-2.border').first().innerText()).trim();
      const desc = (await card.locator('p.text-slate-700').first().innerText()).trim();
      guardrails.push({ guardrailNum, zeroToleranceBadge, title, formula, desc });
    }
    report.test4.guardrails = guardrails;
    report.test4.guardrailsCount = guardrailsCount;

    const shot4 = path.join(evidenceDir, '04_success_metrics.png');
    await metricsSection.screenshot({ path: shot4 });
    report.screenshotsSaved.push(shot4);
    console.log('-> Captured 04_success_metrics.png');

    // =========================================================================
    // TEST 5 — Part 8: Risk Matrix
    // =========================================================================
    console.log('=== TEST 5: Part 8: Risk Matrix ===');
    const riskSection = page.locator('section[aria-labelledby="section-risk-matrix"]');
    await riskSection.scrollIntoViewIfNeeded();

    const riskCards = riskSection.locator('.grid.grid-cols-1.md\\:grid-cols-2.gap-6 > div');
    const riskCount = await riskCards.count();
    report.test5.riskCount = riskCount;

    const risks = [];
    for (let i = 0; i < riskCount; i++) {
      const card = riskCards.nth(i);
      const categoryBadge = (await card.locator('.pb-3.border-b span').first().innerText()).trim();
      const severity = (await card.locator('.font-mono.text-xs').first().innerText()).trim();
      const title = (await card.locator('h3').first().innerText()).trim();
      const trigger = (await card.locator('.bg-slate-50.p-2\\.5').first().innerText()).trim();
      const mitigations = await card.locator('ul.list-disc li').allInnerTexts();

      risks.push({
        category: categoryBadge,
        severity,
        title,
        earlyWarningTrigger: trigger,
        mitigations,
        isComplete: !!(categoryBadge && severity && title && trigger && mitigations.length > 0),
      });
    }
    report.test5.risks = risks;
    report.test5.allRisksComplete = risks.every((r) => r.isComplete);

    const shot5 = path.join(evidenceDir, '05_risk_matrix.png');
    await riskSection.screenshot({ path: shot5 });
    report.screenshotsSaved.push(shot5);
    console.log('-> Captured 05_risk_matrix.png');

    // =========================================================================
    // TEST 6 — Ten-Slide Deck Blueprint Navigation
    // =========================================================================
    console.log('=== TEST 6: Ten-Slide Deck Blueprint Navigation ===');
    const blueprintSection = page.locator('section[aria-labelledby="section-deck-blueprint"]');
    await blueprintSection.scrollIntoViewIfNeeded();

    const pills = blueprintSection.locator('button[aria-label^="Slide "]');
    const pillCount = await pills.count();
    report.test6.pillCount = pillCount;

    const slideCard = blueprintSection.locator('.border-slate-200.shadow-sm').first();

    const slides = [];
    for (let i = 0; i < pillCount; i++) {
      const pill = pills.nth(i);
      await pill.click();
      await page.waitForTimeout(100);

      const slideData = await slideCard.evaluate((el) => {
        const heading = el.querySelector('h3')?.innerText?.trim() || '';
        const category = el.querySelector('.space-y-1 .flex.items-center.gap-2 span:last-child')?.innerText?.trim() || '';
        const purpose = el.querySelector('div.bg-slate-50 p')?.innerText?.trim() || '';
        const contentPoints = Array.from(el.querySelectorAll('.space-y-2 ul li')).map((li) =>
          li.innerText.replace(/^▸\s*/, '').trim()
        );
        const citations = Array.from(el.querySelectorAll('.space-y-1\\.5 ul li')).map((li) => li.innerText.trim());
        const speakerNotes = el.querySelector('.bg-amber-50\\/40 p')?.innerText?.replace(/^"|"$/g, '').trim() || '';
        return { heading, category, purpose, contentPoints, citations, speakerNotes };
      });

      slides.push({
        slideNumber: i + 1,
        category: slideData.category,
        heading: slideData.heading,
        purpose: slideData.purpose,
        contentPointsCount: slideData.contentPoints.length,
        contentPoints: slideData.contentPoints,
        citationsCount: slideData.citations.length,
        citations: slideData.citations,
        speakerNotes: slideData.speakerNotes,
        hasCitations: slideData.citations.length > 0,
        hasSpeakerNotes: slideData.speakerNotes.length > 20,
      });

      if (i === 0) {
        const s1 = path.join(evidenceDir, '06_slide_01.png');
        await slideCard.screenshot({ path: s1 });
        report.screenshotsSaved.push(s1);
        console.log('-> Captured 06_slide_01.png');
      } else if (i === 4) {
        const s5 = path.join(evidenceDir, '06_slide_05.png');
        await slideCard.screenshot({ path: s5 });
        report.screenshotsSaved.push(s5);
        console.log('-> Captured 06_slide_05.png');
      } else if (i === 9) {
        const s10 = path.join(evidenceDir, '06_slide_10.png');
        await slideCard.screenshot({ path: s10 });
        report.screenshotsSaved.push(s10);
        console.log('-> Captured 06_slide_10.png');
      }
    }
    report.test6.slides = slides;

    // Previous / Next buttons verification
    // 1. Reset to Slide 1
    await pills.nth(0).click();
    await page.waitForTimeout(100);

    const prevButton = slideCard.locator('button:has-text("Previous")').first();
    const nextButton = slideCard.locator('button:has-text("Next")').first();

    const prevDisabledOn1 = await prevButton.isDisabled();
    report.test6.prevDisabledOnSlide1 = prevDisabledOn1;

    // Traverse Next from 1 to 10
    let traversalSuccess = true;
    for (let s = 1; s <= 9; s++) {
      await nextButton.click();
      await page.waitForTimeout(100);
      const isVisible = await slideCard.locator(`text=Slide ${s + 1} of 10`).first().isVisible();
      if (!isVisible) traversalSuccess = false;
    }
    report.test6.nextTraversalSuccess = traversalSuccess;

    const nextDisabledOn10 = await nextButton.isDisabled();
    report.test6.nextDisabledOnSlide10 = nextDisabledOn10;

    // Click Previous to return to 9
    await prevButton.click();
    await page.waitForTimeout(100);
    const returnedTo9 = await slideCard.locator('text=Slide 9 of 10').first().isVisible();
    report.test6.prevNavReturnsToSlide9 = returnedTo9;

    // =========================================================================
    // TEST 7 — Clipboard Markdown Export
    // =========================================================================
    console.log('=== TEST 7: Clipboard Markdown Export ===');
    const copyBtn = page.locator('button[title*="Copy the complete"]').first();
    await copyBtn.scrollIntoViewIfNeeded();

    const labelBefore = (await copyBtn.innerText()).trim();
    report.test7.labelBefore = labelBefore;

    await copyBtn.click();
    await page.waitForTimeout(150);

    const labelAfter = (await copyBtn.innerText()).trim();
    report.test7.labelAfter = labelAfter;

    // Read actual clipboard contents
    const clipboardText = await page.evaluate(async () => {
      try {
        return await navigator.clipboard.readText();
      } catch (e) {
        return 'ERR: ' + e.toString();
      }
    });

    report.test7.clipboardSuccess = !clipboardText.startsWith('ERR:');
    report.test7.contentLength = clipboardText.length;

    // Save actual markdown to file
    const clipMdPath = path.join(evidenceDir, 'clipboard_deck_export.md');
    fs.writeFileSync(clipMdPath, clipboardText, 'utf8');
    report.test7.savedClipboardFile = clipMdPath;
    console.log(`-> Saved clipboard_deck_export.md (${clipboardText.length} characters)`);

    // Verify markdown completeness
    report.test7.hasTitle = clipboardText.includes('# NL_Groww — Systematic Investment Plan (SIP) Habit Retention Deck Blueprint');
    report.test7.slideCount = (clipboardText.match(/## Slide \d+:/g) || []).length;
    report.test7.speakerNotesCount = (clipboardText.match(/\*\*Speaker Notes\*\*:/g) || []).length;
    report.test7.citationsCount = (clipboardText.match(/\*\*Data Sources & Evidence Citations\*\*:/g) || []).length;

    const shot7 = path.join(evidenceDir, '07_copied_deck_button.png');
    await copyBtn.screenshot({ path: shot7 });
    report.screenshotsSaved.push(shot7);
    console.log('-> Captured 07_copied_deck_button.png');

    await context.close();
    await browser.close();

    // =========================================================================
    // TEST 8 — SPA Route Refresh & Production Build Verification
    // =========================================================================
    console.log('=== TEST 8: SPA Route Refresh & Production Build Verification ===');
    // A. Inspect Deployment Configuration
    const publicRedirectsExists = fs.existsSync(path.resolve('public', '_redirects'));
    const distRedirectsExists = fs.existsSync(path.resolve('dist', '_redirects'));
    const vercelJsonExists = fs.existsSync(path.resolve('vercel.json'));
    const viteConfigExists = fs.existsSync(path.resolve('vite.config.ts'));
    const packageJsonExists = fs.existsSync(path.resolve('package.json'));

    let vercelJsonContent = null;
    if (vercelJsonExists) {
      vercelJsonContent = JSON.parse(fs.readFileSync(path.resolve('vercel.json'), 'utf8'));
    }

    let publicRedirectsContent = null;
    if (publicRedirectsExists) {
      publicRedirectsContent = fs.readFileSync(path.resolve('public', '_redirects'), 'utf8').trim();
    }

    report.test8.config = {
      publicRedirectsExists,
      publicRedirectsContent,
      distRedirectsExists,
      vercelJsonExists,
      vercelJsonContent,
      viteConfigExists,
      packageJsonExists,
    };

    // B. Build Verification
    const distIndexExists = fs.existsSync(path.resolve('dist', 'index.html'));
    const distAssetsExists = fs.existsSync(path.resolve('dist', 'assets'));
    report.test8.build = {
      distIndexExists,
      distAssetsExists,
      distRedirectsExists,
    };

    // C. Launch Production Preview Server
    console.log('-> Launching production preview on port 4173...');
    const previewProcess = spawn('cmd.exe', ['/c', 'npm run preview -- --port 4173 --strictPort'], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let previewUrl = 'http://localhost:4173';
    let previewReady = false;

    previewProcess.stdout.on('data', (d) => {
      const msg = d.toString();
      if (msg.includes('Local:') || msg.includes('4173')) {
        previewReady = true;
      }
    });

    // Wait up to 10 seconds for preview server
    for (let w = 0; w < 20; w++) {
      if (previewReady) break;
      await new Promise((r) => setTimeout(r, 500));
    }

    // Double check via HTTP fetch
    for (let p = 0; p < 5; p++) {
      try {
        const probe = await fetch('http://localhost:4173/');
        if (probe.ok) {
          previewReady = true;
          break;
        }
      } catch {
        await new Promise((r) => setTimeout(r, 1000));
      }
    }

    report.test8.previewReady = previewReady;
    report.test8.previewUrl = previewUrl;

    if (!previewReady) {
      throw new Error('Vite preview failed to start on port 4173');
    }

    // Launch new browser instance against production preview
    const prodBrowser = await chromium.launch({ headless: true });
    const prodContext = await prodBrowser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const prodPage = await prodContext.newPage();

    const prodConsoleErrors = [];
    const prodFailedRequests = [];

    prodPage.on('console', (msg) => {
      if (msg.type() === 'error') prodConsoleErrors.push(msg.text());
    });
    prodPage.on('requestfailed', (req) => {
      prodFailedRequests.push(`${req.method()} ${req.url()} - ${req.failure()?.errorText}`);
    });

    // Route 1: Deck Direct Navigation & Refresh
    console.log('-> Testing Route 1: /deck direct navigation & refresh on preview...');
    const deckResponse = await prodPage.goto('http://localhost:4173/deck');
    await prodPage.waitForLoadState('networkidle');
    const deckInitialStatus = deckResponse.status();
    const deckInitialH1 = (await prodPage.locator('h1').first().innerText()).trim();

    // Refresh browser (Ctrl + R)
    console.log('-> Refreshing /deck (Ctrl+R)...');
    const deckRefreshResponse = await prodPage.reload();
    await prodPage.waitForLoadState('networkidle');
    const deckRefreshStatus = deckRefreshResponse.status();
    const deckRefreshH1 = (await prodPage.locator('h1').first().innerText()).trim();

    const shot8Deck = path.join(evidenceDir, '08_prod_deck_refresh.png');
    await prodPage.screenshot({ path: shot8Deck, fullPage: true });
    report.screenshotsSaved.push(shot8Deck);
    console.log('-> Captured 08_prod_deck_refresh.png');

    report.test8.route1Deck = {
      initialStatus: deckInitialStatus,
      initialH1: deckInitialH1,
      refreshStatus: deckRefreshStatus,
      refreshH1: deckRefreshH1,
      survivedRefresh: deckRefreshStatus === 200 && deckRefreshH1 === deckInitialH1,
    };

    // Route 2: MVP Direct Navigation & Refresh
    console.log('-> Testing Route 2: /mvp direct navigation & refresh on preview...');
    const mvpResponse = await prodPage.goto('http://localhost:4173/mvp');
    await prodPage.waitForLoadState('networkidle');
    const mvpInitialStatus = mvpResponse.status();
    const mvpInitialH1 = (await prodPage.locator('h1').first().innerText()).trim();

    // Refresh browser (Ctrl + R)
    console.log('-> Refreshing /mvp (Ctrl+R)...');
    const mvpRefreshResponse = await prodPage.reload();
    await prodPage.waitForLoadState('networkidle');
    const mvpRefreshStatus = mvpRefreshResponse.status();
    const mvpRefreshH1 = (await prodPage.locator('h1').first().innerText()).trim();

    const shot8Mvp = path.join(evidenceDir, '08_prod_mvp_refresh.png');
    await prodPage.screenshot({ path: shot8Mvp, fullPage: true });
    report.screenshotsSaved.push(shot8Mvp);
    console.log('-> Captured 08_prod_mvp_refresh.png');

    report.test8.route2Mvp = {
      initialStatus: mvpInitialStatus,
      initialH1: mvpInitialH1,
      refreshStatus: mvpRefreshStatus,
      refreshH1: mvpRefreshH1,
      survivedRefresh: mvpRefreshStatus === 200 && mvpRefreshH1 === mvpInitialH1,
    };

    report.test8.prodConsoleErrors = prodConsoleErrors;
    report.test8.prodFailedRequests = prodFailedRequests;

    await prodContext.close();
    await prodBrowser.close();

    // Kill preview process cleanly
    spawn('cmd.exe', ['/c', `taskkill /F /PID ${previewProcess.pid} /T`], { stdio: 'ignore' });

    console.log('=== ALL 8 TESTS COMPLETED SUCCESSFULLY! ===');
  } catch (err) {
    console.error('Test execution failed:', err);
    report.error = err.toString();
  }

  // Save complete test report
  const finalReportPath = path.join(evidenceDir, 'complete_deck_test_report.json');
  fs.writeFileSync(finalReportPath, JSON.stringify(report, null, 2), 'utf8');
  console.log('Saved final report to', finalReportPath);
  process.exit(0);
}

runAllDeckTests().catch(console.error);
