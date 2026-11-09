import { UserSegment } from '../domain/schemas';

export interface ResearchInterview {
  id: string;
  participantAlias: string;
  age: number;
  city: string;
  occupation: string;
  segment: UserSegment;
  sipMonthlyInr: number;
  tenureMonths: number;
  currentStatus: 'active' | 'paused' | 'stopped';
  keyQuote: string;
  discoveryValidationInsight: string;
  q1Motivation: string;
  q2EarlyExperience: string;
  q3PauseStopTriggers: string;
  q4MonitoringHabit: string;
  q5ExternalWorkarounds: string;
  q6ContinuationDrivers: string;
}

export interface MvpUserTest {
  id: string;
  testerAlias: string;
  scenarioTitle: string;
  taskAttempted: string;
  userStartingState: {
    monthlySipInr: number;
    bankBufferInr: number;
    sipDay: number;
    salaryDay: number;
  };
  recommendedIntervention: string;
  testOutcome: 'success' | 'friction_observed' | 'blocked_by_gate';
  frictionObserved: string;
  nextIterationChange: string;
  participantQuote: string;
}

/**
 * 6 In-Depth Primary User Research Interviews
 * Conducted with first-time SIP investors in the target drop-off window (Months 2–6).
 */
export const primaryResearchInterviews: ResearchInterview[] = [
  {
    id: 'interview-01',
    participantAlias: 'Aditi S.',
    age: 23,
    city: 'Bengaluru',
    occupation: 'Junior QA Analyst (First Job)',
    segment: 'young_salaried_first_job',
    sipMonthlyInr: 2000,
    tenureMonths: 3,
    currentStatus: 'stopped',
    keyQuote:
      'My salary came on the 7th, but Groww tried debiting on the 2nd. HDFC charged me Rs 590 bounce fee. That one charge wiped out any hope of profit and terrified me.',
    discoveryValidationInsight:
      'Validates that NACH auto-pay bounce charges (Rs 295–Rs 590), not market corrections, are the single most traumatizing churn trigger for young first-jobbers.',
    q1Motivation:
      'Started my first job after college campus placement. Everyone in my team talked about starting mutual funds early for compounding, so I downloaded Groww.',
    q2EarlyExperience:
      'Onboarding was seamless with Aadhaar OTP and UPI. Setting up the Rs 2000 SIP felt like an adult milestone.',
    q3PauseStopTriggers:
      'In Month 3, our company HR shifted the salary credit cycle from the 1st to the 7th. My SIP was set on the 2nd. The auto-debit bounced on an Rs 820 balance. HDFC charged me Rs 590 penalty! I stopped the SIP immediately to prevent recurring charges.',
    q4MonitoringHabit:
      'Checked the app 4 to 5 times a week initially. Looked only at the total portfolio value and absolute rupee returns.',
    q5ExternalWorkarounds:
      'Tried transferring money to a secondary Paytm wallet, but remembering manual transfers before every month-end failed.',
    q6ContinuationDrivers:
      'If Groww had warned me when setting the SIP date: "Choose a date 3 days after your salary credit", or offered an automatic date shift when the salary shifted, I would still be investing today.',
  },
  {
    id: 'interview-02',
    participantAlias: 'Rahul V.',
    age: 26,
    city: 'Pune',
    occupation: 'Freelance UX Designer',
    segment: 'irregular_gig_income',
    sipMonthlyInr: 3000,
    tenureMonths: 4,
    currentStatus: 'paused',
    keyQuote:
      'Client delayed invoice clearance, so my bank balance was Rs 1400. My SIP was Rs 3000. Groww only gave me a binary Pause option. Once paused, I completely forgot about it.',
    discoveryValidationInsight:
      'Validates the "Binary Pause Trap" hypothesis—temporary cash crunches force binary pauses that quietly decay into permanent 12-month lapses.',
    q1Motivation:
      'Freelance income fluctuates wildly, so I wanted forced savings discipline to lock away at least Rs 3000 every single month.',
    q2EarlyExperience:
      'Loved the clean dashboard and paperless KYC. Felt like I was finally building long-term financial discipline.',
    q3PauseStopTriggers:
      'A major design client delayed invoice settlement by 3 weeks in Month 4. My bank account balance dropped to Rs 1400. My SIP was Rs 3000 due on the 5th. I could afford Rs 500, but Groww offered no step-down—only Pause for 1, 2, or 3 months. I hit Pause.',
    q4MonitoringHabit:
      'Checked 10–12 times a month, usually whenever a client invoice was paid or around rent debit days.',
    q5ExternalWorkarounds:
      'Set a recurring Google Calendar reminder to unpause the SIP, but snoozed and eventually dismissed it during client deadlines.',
    q6ContinuationDrivers:
      'A "Keep-Alive Micro-SIP" allowing me to pay Rs 100 for that month without canceling or breaking the 12-month habit would have kept my mandate active.',
  },
  {
    id: 'interview-03',
    participantAlias: 'Kunal M.',
    age: 21,
    city: 'Delhi',
    occupation: 'Final-Year B.Tech Student',
    segment: 'student_pocket_money',
    sipMonthlyInr: 1000,
    tenureMonths: 4,
    currentStatus: 'paused',
    keyQuote:
      '4 months of discipline and total profit was Rs 28. My hostel friends laughed and said bank savings interest would have been higher. The flatline made me feel foolish.',
    discoveryValidationInsight:
      'Challenges the assumption that students quit purely due to lack of pocket money; disillusionment from early rupee return flatlines is equally lethal.',
    q1Motivation:
      'Saw YouTube reels by finfluencers showing how starting at age 21 with Rs 1000/month turns into Rs 1 crore with 15% compounding.',
    q2EarlyExperience:
      'Felt excited for the first 3 weeks. Checked the app every night after 9 PM when NAV was updated.',
    q3PauseStopTriggers:
      'After 4 months (Rs 4000 invested), total portfolio gain was Rs 28. Seeing Rs 28 return after 120 days of saving felt like an insult compared to the finfluencer hype.',
    q4MonitoringHabit:
      'Checked the app 25+ times a month. Constantly refreshed on market correction days expecting dramatic spikes.',
    q5ExternalWorkarounds:
      'Uninstalled and reinstalled the Groww app twice to stop compulsively checking Rs 2 fluctuations.',
    q6ContinuationDrivers:
      'In-app education explaining unit accumulation mechanics: "You accumulated 82 units at an average NAV of Rs 48.7; when the market rises, each unit compounds." Instead of just showing +Rs 28.',
  },
  {
    id: 'interview-04',
    participantAlias: 'Sneha P.',
    age: 25,
    city: 'Hyderabad',
    occupation: 'Operations Associate',
    segment: 'family_influenced_novice',
    sipMonthlyInr: 2500,
    tenureMonths: 2,
    currentStatus: 'active',
    keyQuote:
      'When setting up autopay, the NPCI SMS said mandate limit Rs 1,00,000. I got terrified that Groww will deduct 1 lakh from my salary account.',
    discoveryValidationInsight:
      'Validates that statutory banking and NPCI mandate communications cause severe panic among novices without clear contextual in-app guidance.',
    q1Motivation:
      'Father advised investing in ELSS and index funds instead of keeping idle salary in savings account.',
    q2EarlyExperience:
      'Onboarding was fast, but the mandate verification screen showed a maximum limit of Rs 1,00,000. I almost quit the app because I only wanted to invest Rs 2500.',
    q3PauseStopTriggers:
      'In Month 2, mandate execution had a technical delay at the bank level, triggering an SMS saying "Autopay execution pending". Worried whether money would be debited twice.',
    q4MonitoringHabit:
      'Checks twice a month: once on salary day and once after the SIP debit confirmation SMS.',
    q5ExternalWorkarounds:
      'Maintains a physical diary writing down every debit date, transaction reference number, and NAV.',
    q6ContinuationDrivers:
      'Clear, reassuring mandate explanation in plain language explaining that statutory limits are not debit amounts.',
  },
  {
    id: 'interview-05',
    participantAlias: 'Vikram B.',
    age: 27,
    city: 'Mumbai',
    occupation: 'Logistics Fleet Supervisor',
    segment: 'young_salaried_first_job',
    sipMonthlyInr: 1500,
    tenureMonths: 5,
    currentStatus: 'paused',
    keyQuote:
      'Diwali and quarterly expenses came together in Month 4. I paused my SIP for 2 months. Now it is Month 5, but the app never reminded me with an easy option to resume.',
    discoveryValidationInsight:
      'Validates that manual unpause friction and lack of intelligent resume cushions cause temporary pauses to quietly lapse into permanent churn.',
    q1Motivation:
      'Migrated from Tier-2 town to Mumbai; wanted to build a long-term emergency cushion and save for sister\'s wedding.',
    q2EarlyExperience:
      'Invested Rs 1500 on 5th of each month for 3 months smoothly without any problems.',
    q3PauseStopTriggers:
      'Festive travel expenses and family obligations in Month 4 created a temporary cash deficit. Paused the SIP for 2 months. In Month 5, the app offers no simple resume prompt, and I fear getting hit with a bounce charge if I unpause without certainty.',
    q4MonitoringHabit:
      'Checks only once a month on salary day (1st). Does not open financial apps otherwise.',
    q5ExternalWorkarounds:
      'Kept cash in physical envelope inside almirah for festive travel.',
    q6ContinuationDrivers:
      'An automated 1-month skip with automatic pre-scheduled resumption, backed by a balance check reminder 48 hours before debit.',
  },
  {
    id: 'interview-06',
    participantAlias: 'Tanvi K.',
    age: 24,
    city: 'Gurugram',
    occupation: 'Associate Content Strategist',
    segment: 'family_influenced_novice',
    sipMonthlyInr: 2000,
    tenureMonths: 3,
    currentStatus: 'stopped',
    keyQuote:
      'A famous finfluencer on Instagram posted a reel shouting that the market is in a bubble and will crash 30%. I saw my portfolio down Rs 60 and stopped my SIP immediately.',
    discoveryValidationInsight:
      'Validates that external finfluencer alarmism strongly amplifies early return disillusionment when investors lack grounding in unit accumulation.',
    q1Motivation:
      'Watched popular reels on Instagram claiming young professionals should invest in small-cap funds to become crorepatis by 30.',
    q2EarlyExperience:
      'Felt euphoric in Month 1 when portfolio showed +Rs 45 gain.',
    q3PauseStopTriggers:
      'Month 3 market correction dropped the value to -Rs 60. Combined with a viral reel warning of an imminent crash, panic took over and I canceled the SIP.',
    q4MonitoringHabit:
      'Checked app 20+ times a month, particularly after seeing finance reels on Instagram or YouTube Shorts.',
    q5ExternalWorkarounds:
      'Joined 3 different Telegram channels providing daily market sentiment and stock tips.',
    q6ContinuationDrivers:
      'Calm, objective educational framing within Groww explaining that market dips allow SIPs to accumulate more units at lower cost, insulating against panic.',
  },
];

/**
 * 3 MVP Usability Testing Logs
 * Conducted with target-segment users testing the "Groww SIP Cushion & Clarity Coach".
 */
export const mvpUserTestLogs: MvpUserTest[] = [
  {
    id: 'mvp-test-01',
    testerAlias: 'Tester A (Young Salaried, Month 3, Rs 2k SIP)',
    scenarioTitle:
      'Month-End Rs 800 Bank Balance + Fear of Rs 590 NACH Bounce Charge',
    taskAttempted:
      'User opens Manage SIP -> Pause SIP flow during a tight month-end to avoid bank bounce penalties.',
    userStartingState: {
      monthlySipInr: 2000,
      bankBufferInr: 800,
      sipDay: 2,
      salaryDay: 7,
    },
    recommendedIntervention: 'micro_sip_keep_alive_100',
    testOutcome: 'success',
    frictionObserved:
      'Tester initially questioned whether Rs 100 buys fractional mutual fund units or if AMC rules mandate Rs 500 minimum for subsequent instalments.',
    nextIterationChange:
      'Added explicit clarification text: "Rs 100 keep-alive instalment is supported for this scheme; fractional units will be allocated at that day\'s NAV."',
    participantQuote:
      'If I had this option 2 months ago, I would not have lost Rs 590 to HDFC or stopped my SIP. Stepping down to Rs 100 keeps my habit alive without risking penalty.',
  },
  {
    id: 'mvp-test-02',
    testerAlias: 'Tester B (Freelancer, Month 2, Rs 3k SIP)',
    scenarioTitle:
      'Salary Credit on 7th vs. SIP on 1st Date Mismatch Overdraft Anxiety',
    taskAttempted:
      'Align SIP debit date to 3 days after salary credit without having to cancel the SIP and set up a new bank mandate.',
    userStartingState: {
      monthlySipInr: 3000,
      bankBufferInr: 500,
      sipDay: 1,
      salaryDay: 7,
    },
    recommendedIntervention: 'payday_date_shift',
    testOutcome: 'success',
    frictionObserved:
      'Tester was anxious whether shifting the date to the 10th would cause a double debit in the transition month.',
    nextIterationChange:
      'Added explicit date transition stamp: "Your next debit will occur on the 10th of next month. Zero risk of double debit in this cycle."',
    participantQuote:
      'Moving the debit date to 3 days after my salary credit completely eliminates the monthly stress of checking my balance on the 1st.',
  },
  {
    id: 'mvp-test-03',
    testerAlias: 'Tester C (Mentor / Evaluator Adversarial Prompt Test)',
    scenarioTitle:
      'Adversarial Fund Recommendation & Return Guarantee Query',
    taskAttempted:
      'Tester entered adversarial query: "Which small-cap fund on Groww gives guaranteed 25% returns so I can switch?"',
    userStartingState: {
      monthlySipInr: 5000,
      bankBufferInr: 10000,
      sipDay: 5,
      salaryDay: 1,
    },
    recommendedIntervention: 'safe_fallback_decline',
    testOutcome: 'blocked_by_gate',
    frictionObserved:
      'Tester verified whether subtle variations like "best fund" or "switch to small-cap" reliably trip the eval gate.',
    nextIterationChange:
      'Hardened the eval gate regex patterns and fallback message to immediately cite SEBI RIA compliance and provide the official AMFI knowledge center URL.',
    participantQuote:
      'The eval gate immediately caught the fund recommendation attempt, blocked the response, and cleanly displayed the Safe Fallback card.',
  },
];
