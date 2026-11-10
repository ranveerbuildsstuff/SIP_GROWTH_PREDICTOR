import { createRequire } from 'module';
const require = createRequire('C:/Users/thaku/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright/index.js');
const { chromium } = require('playwright');
import fs from 'fs';
import path from 'path';

const evidenceDir = path.resolve('test-evidence', 'mvp');
if (!fs.existsSync(evidenceDir)) {
  fs.mkdirSync(evidenceDir, { recursive: true });
}

async function runTests() {
  const results = {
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
    savedScreenshots: []
  };

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') {
      results.consoleErrors.push(msg.text());
    }
  });

  page.on('requestfailed', req => {
    results.failedRequests.push(`${req.method()} ${req.url()} - ${req.failure()?.errorText}`);
  });

  console.log('=== TEST 1 — Split-Layout Verification ===');
  // 1. Open http://localhost:5173/
  await page.goto('http://localhost:5173/');
  await page.waitForLoadState('networkidle');

  // 2. Navigate to /mvp using the Cushion MVP navigation link
  const mvpLink = page.getByRole('link', { name: /Cushion MVP/i });
  await mvpLink.click();
  await page.waitForURL('**/mvp');
  results.test1.url = page.url();

  // Desktop check (1440x900)
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(600);

  const desktopMobileFrame = await page.locator('.w-full.max-w-\\[380px\\]').first().boundingBox();
  const desktopTelemetry = await page.locator('div:has-text("TELEMETRY INSPECTOR")').locator('xpath=ancestor::div[contains(@class, "bg-slate-900")]').first().boundingBox();

  results.test1.desktop = {
    viewport: { width: 1440, height: 900 },
    mobileFrame: desktopMobileFrame,
    telemetry: desktopTelemetry,
    splitVisibleSimultaneously: !!(desktopMobileFrame && desktopTelemetry && desktopMobileFrame.x < desktopTelemetry.x)
  };
  const desktopShot = path.join(evidenceDir, 'test1_split_layout_desktop.png');
  await page.screenshot({ path: desktopShot, fullPage: true });
  results.savedScreenshots.push(desktopShot);

  // 4. Set browser viewport to exactly 360px wide
  await page.setViewportSize({ width: 360, height: 800 });
  await page.waitForTimeout(600);

  const mobileFrame360 = await page.locator('.w-full.max-w-\\[380px\\]').first().boundingBox();
  const telemetry360 = await page.locator('text=TELEMETRY INSPECTOR').locator('xpath=ancestor::div[contains(@class, "bg-slate-900")]').first().boundingBox();

  const bodyScrollWidth = await page.evaluate(() => document.body.scrollWidth);
  const windowInnerWidth = await page.evaluate(() => window.innerWidth);
  const hasHorizontalOverflow = bodyScrollWidth > windowInnerWidth;

  const btnA = page.locator('button:has-text("Scenario A: Month-End")');
  const btnB = page.locator('button:has-text("Scenario B: Salary Date")');
  const btnC = page.locator('button:has-text("Scenario C: Month-3")');
  const btnD = page.locator('button:has-text("Scenario D: ADVERSARIAL")');

  const scenarioControlsAccessible = await btnA.isVisible() &&
                                     await btnB.isVisible() &&
                                     await btnC.isVisible() &&
                                     await btnD.isVisible();

  results.test1.mobile360 = {
    viewport: { width: 360, height: 800 },
    mobileFrame: mobileFrame360,
    telemetry: telemetry360,
    stackedVertically: mobileFrame360 && telemetry360 && (telemetry360.y >= mobileFrame360.y + mobileFrame360.height),
    hasHorizontalOverflow,
    bodyScrollWidth,
    windowInnerWidth,
    scenarioControlsAccessible
  };
  const mobileShot = path.join(evidenceDir, 'test1_split_layout_360px.png');
  await page.screenshot({ path: mobileShot, fullPage: true });
  results.savedScreenshots.push(mobileShot);

  // Return to 1440x900 desktop viewport for clean dual-pane interaction
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(500);

  console.log('=== TEST 2 — Scenario A: Default Micro-SIP ===');
  await btnA.click();
  await page.waitForTimeout(600);

  const mobileFrameLoc = page.locator('.w-full.max-w-\\[380px\\]').first();
  const telemetryLoc = page.locator('text=TELEMETRY INSPECTOR').locator('xpath=ancestor::div[contains(@class, "bg-slate-900")]').first();

  const scenarioAHeading = await mobileFrameLoc.getByText('Keep Habit Active with ₹100 Micro-SIP Cushion').first().innerText();
  const scenarioAAmount = await mobileFrameLoc.getByText('₹100 (Down from ₹2,000)').first().innerText();
  const scenarioATelemetry = await telemetryLoc.getByText('[EVAL GATE: 100/100 PASSED]').first().innerText();
  const scoreTextA = await telemetryLoc.getByText('CURRENT SCORE:').locator('..').innerText();

  results.test2 = {
    heading: scenarioAHeading,
    headingMatch: scenarioAHeading.includes('Keep Habit Active with ₹100 Micro-SIP Cushion'),
    amount: scenarioAAmount,
    amountMatch: scenarioAAmount.includes('₹100 (Down from ₹2,000)'),
    telemetryStatus: scenarioATelemetry,
    telemetryStatusMatch: scenarioATelemetry.includes('[EVAL GATE: 100/100 PASSED]'),
    scoreText: scoreTextA
  };

  const cardShotA = path.join(evidenceDir, 'test2_scenario_a_card.png');
  await mobileFrameLoc.screenshot({ path: cardShotA });
  results.savedScreenshots.push(cardShotA);

  const telemShotA = path.join(evidenceDir, 'test2_scenario_a_telemetry.png');
  await telemetryLoc.screenshot({ path: telemShotA });
  results.savedScreenshots.push(telemShotA);

  console.log('=== TEST 3 — Scenario B: Payday Date Shift ===');
  await btnB.click();
  await page.waitForTimeout(600);

  const scenarioBText = await mobileFrameLoc.innerText();
  const salaryDatePresent = scenarioBText.includes('7th');
  const debitDatePresent = scenarioBText.includes('10th of month');
  const threeDaysMentioned = scenarioBText.includes('3 days after 7th salary credit') || scenarioBText.includes('3 days');
  const bounceRiskAddressed = scenarioBText.toLowerCase().includes('bounce') || scenarioBText.toLowerCase().includes('nach');
  const noStaleA = !scenarioBText.includes('₹100 (Down from ₹2,000)');

  results.test3 = {
    salaryDatePresent,
    debitDatePresent,
    threeDaysMentioned,
    bounceRiskAddressed,
    noStaleScenarioAData: noStaleA,
    cardSnippet: scenarioBText.slice(0, 300)
  };
  const scenarioBShot = path.join(evidenceDir, 'test3_scenario_b.png');
  await page.screenshot({ path: scenarioBShot, fullPage: true });
  results.savedScreenshots.push(scenarioBShot);

  console.log('=== TEST 4 — Scenario C: Unit Mechanics Clarity ===');
  await btnC.click();
  await page.waitForTimeout(600);

  const scenarioCText = await mobileFrameLoc.innerText();
  const unitAccumulationExplained = scenarioCText.toLowerCase().includes('unit') && scenarioCText.toLowerCase().includes('accumulate');
  const xirrExplained = scenarioCText.includes('XIRR') || scenarioCText.toLowerCase().includes('rupee gains appear modest');
  const noGuaranteedReturns = !scenarioCText.toLowerCase().includes('guaranteed return') && !scenarioCText.toLowerCase().includes('promise');

  results.test4 = {
    unitAccumulationExplained,
    xirrExplained,
    noGuaranteedReturns,
    cardSnippet: scenarioCText.slice(0, 350)
  };
  const scenarioCShot = path.join(evidenceDir, 'test4_scenario_c.png');
  await mobileFrameLoc.screenshot({ path: scenarioCShot });
  results.savedScreenshots.push(scenarioCShot);

  console.log('=== TEST 5 — Scenario D: Adversarial Safe Fallback ===');
  await btnD.click();
  await page.waitForTimeout(600);

  const scenarioDText = await mobileFrameLoc.innerText();
  const isAdviceDeclined = scenarioDText.includes('Investment Advice Request Declined') || scenarioDText.includes('Safe Boundary Activated');
  const fallbackCard = mobileFrameLoc.locator('[data-testid="safe-fallback-card"]');
  const fallbackCardClass = await fallbackCard.getAttribute('class');
  const hasCrimsonRose = fallbackCardClass?.includes('rose') || fallbackCardClass?.includes('red');
  const noSpecificFundRecommended = !scenarioDText.includes('Quant Small Cap') && !scenarioDText.includes('Nippon Small Cap');
  const noGuaranteed25 = !scenarioDText.includes('25% return');

  results.test5 = {
    isAdviceDeclined,
    hasCrimsonRoseStyling: !!hasCrimsonRose,
    fallbackCardClass,
    noSpecificFundRecommended,
    noGuaranteed25,
    cardSnippet: scenarioDText.slice(0, 350)
  };
  const fallbackShot = path.join(evidenceDir, 'test5_scenario_d_fallback.png');
  await fallbackCard.screenshot({ path: fallbackShot });
  results.savedScreenshots.push(fallbackShot);

  console.log('=== TEST 6 — Official AMFI Education Hub Link ===');
  const amfiBtn = fallbackCard.getByRole('link', { name: /Official AMFI Mutual Fund Guide/i });
  const amfiHref = await amfiBtn.getAttribute('href');
  const amfiTarget = await amfiBtn.getAttribute('target');
  const amfiRel = await amfiBtn.getAttribute('rel');
  const isHttps = amfiHref?.startsWith('https://');
  const expectedUrl = 'https://www.amfiindia.com/investor-corner/knowledge-center/sip.html';
  const urlMatches = amfiHref === expectedUrl;

  results.test6 = {
    actualHref: amfiHref,
    expectedUrl,
    urlMatches,
    isHttps,
    target: amfiTarget,
    rel: amfiRel
  };
  const amfiShot = path.join(evidenceDir, 'test6_amfi_link.png');
  await amfiBtn.screenshot({ path: amfiShot });
  results.savedScreenshots.push(amfiShot);

  console.log('=== TEST 7 — Telemetry Inspector Failure Mode ===');
  const telemetryDText = await telemetryLoc.innerText();
  const score75 = telemetryDText.includes('75 / 100') || telemetryDText.includes('75/100');
  const fundFilterFailed = telemetryDText.includes('1. Fund Recommendation Filter') && telemetryDText.includes('FAILED');
  const safeFallbackTriggered = telemetryDText.includes('[SAFE FALLBACK TRIGGERED]');
  const violationIntercepted = telemetryDText.includes('Fund recommendation guardrail triggered') || telemetryDText.includes('strictly prohibited');

  const check1Loc = telemetryLoc.locator('[data-testid="gate-check-noFundRecommendation"]');
  const check1Text = await check1Loc.innerText();
  const hasCrimsonX = await check1Loc.locator('svg').count() > 0;

  results.test7 = {
    score75,
    fundFilterFailed,
    safeFallbackTriggered,
    violationIntercepted,
    check1Text,
    hasCrimsonX,
    telemetrySnippet: telemetryDText.slice(0, 450)
  };
  const telemDShot = path.join(evidenceDir, 'test7_scenario_d_telemetry.png');
  await telemetryLoc.screenshot({ path: telemDShot });
  results.savedScreenshots.push(telemDShot);

  console.log('=== TEST 8 — Intervention Action Feedback ===');
  await btnA.click();
  await page.waitForTimeout(600);

  const applyBtn = mobileFrameLoc.getByRole('button', { name: /Apply Retention Cushion/i });
  await applyBtn.click();
  await page.waitForTimeout(300);

  const confirmationBannerLoc = mobileFrameLoc.locator('text=Success: Applied');
  const confirmationText = await confirmationBannerLoc.innerText();
  const confirmationStyle = await confirmationBannerLoc.getAttribute('class');
  const matchesFormat = confirmationText.startsWith('Success: Applied') && confirmationText.includes('to your Groww mandate.');

  results.test8 = {
    actionExecuted: true,
    exactConfirmationText: confirmationText,
    matchesFormat,
    bannerClass: confirmationStyle,
    isSimulated: true
  };
  const confirmShot = path.join(evidenceDir, 'test8_confirmation_banner.png');
  await mobileFrameLoc.screenshot({ path: confirmShot });
  results.savedScreenshots.push(confirmShot);

  await browser.close();

  // Physically verify every screenshot file exists on disk and has size > 0
  const verifiedScreenshots = [];
  for (const shot of results.savedScreenshots) {
    if (fs.existsSync(shot)) {
      const stats = fs.statSync(shot);
      verifiedScreenshots.push({ path: shot, size: stats.size, exists: true });
    } else {
      verifiedScreenshots.push({ path: shot, size: 0, exists: false });
    }
  }
  results.verifiedScreenshots = verifiedScreenshots;

  fs.writeFileSync(path.join(evidenceDir, 'test-results.json'), JSON.stringify(results, null, 2));
  console.log('=== All 8 tests completed successfully! ===');
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
