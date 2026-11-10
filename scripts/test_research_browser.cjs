const fs = require('fs');
const path = require('path');

const playwrightPath = path.join(
  process.env.LOCALAPPDATA,
  'npm-cache/_npx/420ff84f11983ee5/node_modules/playwright'
);
const { chromium } = require(playwrightPath);

async function runTests() {
  const report = {
    tests: {},
    consoleErrors: [],
    consoleLogs: [],
    networkFailures: [],
    screenshots: [],
  };

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  page.on('console', (msg) => {
    const text = msg.text();
    const type = msg.type();
    report.consoleLogs.push({ type, text });
    if (type === 'error') {
      report.consoleErrors.push(text);
    }
  });

  page.on('pageerror', (err) => {
    report.consoleErrors.push(err.toString());
  });

  page.on('requestfailed', (req) => {
    report.networkFailures.push({
      url: req.url(),
      failure: req.failure() ? req.failure().errorText : 'failed',
    });
  });

  try {
    // ==========================================
    // TEST 1 — Route Navigation
    // ==========================================
    console.log('--- RUNNING TEST 1: Route Navigation ---');
    await page.goto('http://localhost:5173/');
    await page.waitForLoadState('networkidle');

    // Click Research link in navbar
    const researchNavLink = page.locator('nav a[href="/research"]').first();
    await researchNavLink.click();
    await page.waitForURL('**/research');
    const navigatedUrl = page.url();

    // Verify direct route access
    await page.goto('http://localhost:5173/research');
    await page.waitForLoadState('networkidle');
    const directUrl = page.url();

    const h1Title = (await page.locator('h1').innerText()).trim();

    const screenshot1Path = path.resolve('test-evidence/research/test-1-initial-research-page.png');
    await page.screenshot({ path: screenshot1Path, fullPage: false });
    report.screenshots.push(screenshot1Path);

    report.tests.test1 = {
      name: 'Route Navigation',
      navigatedUrl,
      directUrl,
      h1Title,
      pass:
        directUrl.includes('/research') &&
        h1Title === 'Part 3 & 4 — Primary User Research & Problem Definition',
    };
    console.log('Test 1 Result:', report.tests.test1.pass ? 'PASS' : 'FAIL');

    // ==========================================
    // TEST 2 — Guardrail Banner
    // ==========================================
    console.log('--- RUNNING TEST 2: Guardrail Banner ---');
    const bannerLocator = page.locator(
      'div:has-text("[FELLOWSHIP GUARDRAIL VERIFIED: NON-MARKET-CRASH PROBLEM FRAMING]")'
    ).last();
    await bannerLocator.scrollIntoViewIfNeeded();

    const bannerText = (await bannerLocator.innerText()).trim();
    const bannerBox = await bannerLocator.boundingBox();
    const bannerStyles = await bannerLocator.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        backgroundColor: computed.backgroundColor,
        borderColor: computed.borderColor,
        color: computed.color,
      };
    });

    const hasMonthEnd = /month-end (bank balance )?liquidity crunches/i.test(bannerText);
    const hasNachBounce = /₹295[–-]₹590/i.test(bannerText) && /nach bounce/i.test(bannerText);
    const hasBinaryPause = /binary ("|&quot;)?Pause or Cancel("|&quot;)? architecture/i.test(bannerText);

    const screenshot2Path = path.resolve('test-evidence/research/test-2-guardrail-banner.png');
    await bannerLocator.screenshot({ path: screenshot2Path });
    report.screenshots.push(screenshot2Path);

    report.tests.test2 = {
      name: 'Guardrail Banner',
      bannerText,
      bannerStyles,
      hasMonthEnd,
      hasNachBounce,
      hasBinaryPause,
      pass: hasMonthEnd && hasNachBounce && hasBinaryPause && !!bannerBox,
    };
    console.log('Test 2 Result:', report.tests.test2.pass ? 'PASS' : 'FAIL');

    // ==========================================
    // TEST 3 — Five-Stage Evolution Trace
    // ==========================================
    console.log('--- RUNNING TEST 3: Five-Stage Evolution Trace ---');
    await page.locator('#tab-synthesis').click();
    await page.waitForTimeout(300);

    const evolutionCards = await page.$$eval(
      '.grid.grid-cols-1.md\\:grid-cols-5 > div',
      (cards) =>
        cards.map((c) => {
          const badge = c.querySelector('span')?.innerText?.trim() || '';
          const title = c.querySelector('h4')?.innerText?.trim() || '';
          const desc = c.querySelector('p')?.innerText?.trim() || '';
          const footer = c.querySelector('div:last-child')?.innerText?.trim() || '';
          return { badge, title, desc, footer };
        })
    );

    const screenshot3Path = path.resolve('test-evidence/research/test-3-evolution-trace.png');
    const evolutionCardContainer = page.locator('div:has-text("The 5-Stage Problem Evolution Trace")').first();
    await page.screenshot({ path: screenshot3Path });
    report.screenshots.push(screenshot3Path);

    const expectedStageTitles = [
      'Business Metric',
      'Product Outcomes',
      'AI Discovery Engine',
      'Primary Interviews',
      'Final Problem Definition',
    ];

    const actualStageTitles = evolutionCards.map((c) => c.title);
    const stagesMatch =
      actualStageTitles.length === 5 &&
      expectedStageTitles.every((t, i) => actualStageTitles[i] === t);

    report.tests.test3 = {
      name: 'Five-Stage Evolution Trace',
      stageCount: evolutionCards.length,
      stages: evolutionCards,
      stageTitles: actualStageTitles,
      pass: stagesMatch,
    };
    console.log('Test 3 Result:', report.tests.test3.pass ? 'PASS' : 'FAIL', actualStageTitles);

    // ==========================================
    // TEST 4 — Final Problem Definition Card
    // ==========================================
    console.log('--- RUNNING TEST 4: Final Problem Definition Card ---');
    const pmCard = page.locator('div.border-2.border-slate-900').first();
    await pmCard.scrollIntoViewIfNeeded();

    // Inspect the 6 sections
    const sectionHeaders = await page.$$eval(
      'div.border-2.border-slate-900 span.font-mono.uppercase',
      (els) => els.map((e) => e.innerText.trim()).filter((t) => t.length > 0)
    );

    // Read the 4 workarounds specifically
    const workaroundCards = await page.$$eval(
      'div:has(> span:has-text("5. Existing External Workarounds")) .grid > div',
      (cards) =>
        cards.map((c) => {
          const title = c.querySelector('span')?.innerText?.trim() || '';
          const desc = c.querySelector('p')?.innerText?.trim() || '';
          return { title, desc };
        })
    );

    const screenshot4Path = path.resolve('test-evidence/research/test-4-pm-specification-card.png');
    await pmCard.screenshot({ path: screenshot4Path });
    report.screenshots.push(screenshot4Path);

    const hasTargetSegment = sectionHeaders.some((h) => h.includes('TARGET SEGMENT'));
    const hasMoment = sectionHeaders.some((h) => h.includes('MOMENT / SCENARIO'));
    const hasProductOutcome = sectionHeaders.some((h) => h.includes('PRODUCT OUTCOME'));
    const hasRootCause = sectionHeaders.some((h) => h.includes('ROOT CAUSE'));
    const hasWorkarounds = sectionHeaders.some((h) => h.includes('WORKAROUNDS'));
    const hasValueCreated = await pmCard.locator('text=Value Created for the User').count() > 0;

    const allSixSectionsPresent =
      hasTargetSegment &&
      hasMoment &&
      hasProductOutcome &&
      hasRootCause &&
      hasWorkarounds &&
      hasValueCreated;

    report.tests.test4 = {
      name: 'Final Problem Definition Card',
      sectionHeaders,
      allSixSectionsPresent,
      workaroundCount: workaroundCards.length,
      workarounds: workaroundCards,
      pass: allSixSectionsPresent && workaroundCards.length === 4,
    };
    console.log('Test 4 Result:', report.tests.test4.pass ? 'PASS' : 'FAIL', 'Workarounds:', workaroundCards.map(w => w.title));

    // ==========================================
    // TEST 5 — Six User Interview Transcripts
    // ==========================================
    console.log('--- RUNNING TEST 5: Six User Interview Transcripts ---');
    await page.locator('#tab-interviews').click();
    await page.waitForTimeout(400);

    const testParticipants = ['Aditi S.', 'Rahul V.', 'Kunal M.'];
    const participantDetails = {};

    for (const name of testParticipants) {
      // Click participant on left
      const participantBtn = page.locator(`.lg\\:col-span-4 button:has-text("${name}")`).first();
      await participantBtn.click();
      await page.waitForTimeout(300);

      // Verify active participant in detail view
      const activeHeaderName = (await page.locator('.lg\\:col-span-8 h2').innerText()).trim();

      // Read all 6 dimension cards
      const dimensions = await page.$$eval(
        '.lg\\:col-span-8 .grid.grid-cols-1.md\\:grid-cols-2 > div',
        (cards) =>
          cards.map((c) => {
            const label = c.querySelector('span.font-mono')?.innerText?.trim() || '';
            const tag = c.querySelector('span.inline-flex, span.rounded')?.innerText?.trim() || '';
            const desc = c.querySelector('p')?.innerText?.trim() || '';
            return { label, tag, desc };
          })
      );

      const shotPath = path.resolve(`test-evidence/research/test-5-${name.toLowerCase().replace(/[^a-z]/g, '-')}-transcript.png`);
      await page.screenshot({ path: shotPath });
      report.screenshots.push(shotPath);

      participantDetails[name] = {
        activeName: activeHeaderName,
        dimensions,
        dimensionCount: dimensions.length,
        dimensionLabels: dimensions.map((d) => d.label),
      };
    }

    const test5Pass = testParticipants.every(
      (name) =>
        participantDetails[name].activeName.includes(name) &&
        participantDetails[name].dimensionCount === 6 &&
        participantDetails[name].dimensions.every((d) => d.desc.length > 10)
    );

    report.tests.test5 = {
      name: 'Six User Interview Transcripts',
      participantDetails,
      dimensionLabels: participantDetails['Aditi S.'].dimensionLabels,
      pass: test5Pass,
    };
    console.log('Test 5 Result:', test5Pass ? 'PASS' : 'FAIL', 'Labels:', report.tests.test5.dimensionLabels);

    // ==========================================
    // TEST 6 — Cohort Filter
    // ==========================================
    console.log('--- RUNNING TEST 6: Cohort Filter ---');
    // Ensure on interviews tab
    await page.locator('#tab-interviews').click();
    await page.waitForTimeout(200);

    // Click filter "Young Salaried (First Job) (2)"
    const youngSalariedBtn = page.locator('button:has-text("Young Salaried (First Job)")').first();
    await youngSalariedBtn.click();
    await page.waitForTimeout(300);

    // Read participant list names
    const filteredParticipantNames = await page.$$eval(
      '.lg\\:col-span-4 .space-y-2\\.5 button span.text-sm.font-bold',
      (els) => els.map((e) => e.innerText.trim())
    );

    const screenshot6Path = path.resolve('test-evidence/research/test-6-cohort-filter.png');
    await page.screenshot({ path: screenshot6Path });
    report.screenshots.push(screenshot6Path);

    // Verify selection and transcript loading for both Aditi S. and Vikram B.
    const aditiBtn = page.locator('.lg\\:col-span-4 button:has-text("Aditi S.")').first();
    await aditiBtn.click();
    await page.waitForTimeout(200);
    const aditiDetail = (await page.locator('.lg\\:col-span-8 h2').innerText()).trim();

    const vikramBtn = page.locator('.lg\\:col-span-4 button:has-text("Vikram B.")').first();
    await vikramBtn.click();
    await page.waitForTimeout(200);
    const vikramDetail = (await page.locator('.lg\\:col-span-8 h2').innerText()).trim();

    // Verify filter remains active while switching
    const stillFilteredNames = await page.$$eval(
      '.lg\\:col-span-4 .space-y-2\\.5 button span.text-sm.font-bold',
      (els) => els.map((e) => e.innerText.trim())
    );

    // Test All Cohorts reset
    const allCohortsBtn = page.locator('button:has-text("All Cohorts")').first();
    await allCohortsBtn.click();
    await page.waitForTimeout(300);
    const allParticipantNames = await page.$$eval(
      '.lg\\:col-span-4 .space-y-2\\.5 button span.text-sm.font-bold',
      (els) => els.map((e) => e.innerText.trim())
    );

    const test6Pass =
      filteredParticipantNames.length === 2 &&
      filteredParticipantNames.includes('Aditi S.') &&
      filteredParticipantNames.includes('Vikram B.') &&
      aditiDetail.includes('Aditi S.') &&
      vikramDetail.includes('Vikram B.') &&
      stillFilteredNames.length === 2 &&
      allParticipantNames.length === 6;

    report.tests.test6 = {
      name: 'Cohort Filter',
      filteredParticipantNames,
      aditiLoaded: aditiDetail.includes('Aditi S.'),
      vikramLoaded: vikramDetail.includes('Vikram B.'),
      persistsAcrossSwitch: stillFilteredNames.length === 2,
      resetParticipantCount: allParticipantNames.length,
      allParticipantNames,
      pass: test6Pass,
    };
    console.log('Test 6 Result:', test6Pass ? 'PASS' : 'FAIL', 'Filtered:', filteredParticipantNames);

    // ==========================================
    // TEST 7 — Validation vs. Challenge Matrix
    // ==========================================
    console.log('--- RUNNING TEST 7: Validation vs. Challenge Matrix ---');
    await page.locator('#tab-matrix').click();
    await page.waitForTimeout(400);

    // Column 1: Confirmed Patterns (Teal)
    const confirmedPatterns = await page.$$eval(
      '.grid.grid-cols-1.lg\\:grid-cols-2 > div:first-child .divide-y > div',
      (items) =>
        items.map((it) => {
          const title = it.querySelector('span.text-xs.font-bold')?.innerText?.trim() || '';
          const desc = it.querySelector('p.text-xs')?.innerText?.trim() || '';
          const evidence = it.querySelector('div.font-mono')?.innerText?.trim() || '';
          return { title, desc, evidence };
        })
    );

    // Column 2: Overturned Assumptions (Amber)
    const overturnedAssumptions = await page.$$eval(
      '.grid.grid-cols-1.lg\\:grid-cols-2 > div:last-child .divide-y > div',
      (items) =>
        items.map((it) => {
          const title = it.querySelector('span.text-xs.font-bold')?.innerText?.trim() || '';
          const desc = it.querySelector('p.text-xs')?.innerText?.trim() || '';
          const impact = it.querySelector('div.font-mono')?.innerText?.trim() || '';
          return { title, desc, impact };
        })
    );

    // Check styling
    const col1Border = await page.locator('.grid.grid-cols-1.lg\\:grid-cols-2 > div:first-child').evaluate(
      (el) => window.getComputedStyle(el).borderColor
    );
    const col2Border = await page.locator('.grid.grid-cols-1.lg\\:grid-cols-2 > div:last-child').evaluate(
      (el) => window.getComputedStyle(el).borderColor
    );

    const screenshot7Path = path.resolve('test-evidence/research/test-7-validation-matrix.png');
    await page.screenshot({ path: screenshot7Path });
    report.screenshots.push(screenshot7Path);

    const test7Pass =
      confirmedPatterns.length === 4 &&
      overturnedAssumptions.length === 3 &&
      confirmedPatterns.every((p) => p.title.length > 5) &&
      overturnedAssumptions.every((a) => a.title.length > 5);

    report.tests.test7 = {
      name: 'Validation vs. Challenge Matrix',
      confirmedCount: confirmedPatterns.length,
      overturnedCount: overturnedAssumptions.length,
      confirmedPatterns,
      overturnedAssumptions,
      col1Border,
      col2Border,
      pass: test7Pass,
    };
    console.log(
      'Test 7 Result:',
      test7Pass ? 'PASS' : 'FAIL',
      'Confirmed:',
      confirmedPatterns.length,
      'Overturned:',
      overturnedAssumptions.length
    );

    // ==========================================
    // TEST 8 — Interactive AI Interviewer Sandbox
    // ==========================================
    console.log('--- RUNNING TEST 8: Interactive AI Interviewer Sandbox ---');
    await page.locator('#tab-simulator').click();
    await page.waitForTimeout(400);

    // A: Click single dimension button: 3. Pause/Stop triggers
    const triggerBtn = page.locator('button:has-text("3. Pause/Stop triggers")').first();
    await triggerBtn.click();
    await page.waitForTimeout(400);

    // Inspect conversation bubbles
    const singleLogItems = await page.$$eval(
      '.max-h-\\[500px\\] > div.space-y-2',
      (items) =>
        items.map((it) => {
          const aiDiv = it.querySelector('.bg-slate-100');
          const uDiv = it.querySelector('.border-2.border-slate-200');
          const dimension = aiDiv?.querySelector('span')?.innerText?.trim() || '';
          const question = aiDiv?.querySelector('p')?.innerText?.trim() || '';
          const answer = uDiv?.querySelector('p')?.innerText?.trim() || '';
          const badges = Array.from(uDiv?.querySelectorAll('span') || []).map((b) => b.innerText.trim());
          return { dimension, question, answer, badges };
        })
    );

    const screenshot8aPath = path.resolve('test-evidence/research/test-8-individual-dimension.png');
    await page.screenshot({ path: screenshot8aPath });
    report.screenshots.push(screenshot8aPath);

    // B: Full 6-question simulation
    const fullSimBtn = page.locator('button:has-text("Simulate Full 6-Question Interview")').first();
    await fullSimBtn.click();
    await page.waitForTimeout(500);

    const fullHistoryItems = await page.$$eval(
      '.max-h-\\[500px\\] > div.space-y-2',
      (items) =>
        items.map((it) => {
          const aiDiv = it.querySelector('.bg-slate-100');
          const uDiv = it.querySelector('.border-2.border-slate-200');
          const dimension = aiDiv?.querySelector('span')?.innerText?.trim() || '';
          const question = aiDiv?.querySelector('p')?.innerText?.trim() || '';
          const answer = uDiv?.querySelector('p')?.innerText?.trim() || '';
          const badges = Array.from(uDiv?.querySelectorAll('span') || []).map((b) => b.innerText.trim());
          return { dimension, question, answer, badges };
        })
    );

    const screenshot8bPath = path.resolve('test-evidence/research/test-8-full-interview.png');
    await page.screenshot({ path: screenshot8bPath });
    report.screenshots.push(screenshot8bPath);

    const singlePass =
      singleLogItems.length === 1 &&
      /pause\/stop/i.test(singleLogItems[0].dimension) &&
      singleLogItems[0].answer.length > 20 &&
      singleLogItems[0].question !== singleLogItems[0].answer;

    const fullPass =
      fullHistoryItems.length === 6 &&
      fullHistoryItems.every(
        (item) =>
          item.question.length > 10 &&
          item.answer.length > 20 &&
          item.question !== item.answer &&
          item.badges.some((b) => b.includes('Sentiment'))
      );

    report.tests.test8 = {
      name: 'Interactive AI Interviewer Sandbox',
      singleLogItems,
      fullHistoryCount: fullHistoryItems.length,
      fullHistoryItems,
      singlePass,
      fullPass,
      pass: singlePass && fullPass,
    };
    console.log(
      'Test 8 Result:',
      singlePass && fullPass ? 'PASS' : 'FAIL',
      'Single:',
      singlePass,
      'Full:',
      fullPass,
      'History count:',
      fullHistoryItems.length
    );

  } catch (err) {
    console.error('Test execution failed:', err);
    report.error = err.toString();
  } finally {
    await browser.close();
  }

  // Save report to disk
  fs.writeFileSync(
    path.resolve('test-evidence/research/browser-test-report.json'),
    JSON.stringify(report, null, 2)
  );
  console.log('TEST REPORT WRITTEN SUCCESSFULLY TO test-evidence/research/browser-test-report.json');
}

runTests();
