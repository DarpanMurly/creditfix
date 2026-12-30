import fs from 'node:fs';
import path from 'node:path';
import { runCalibratedDecision } from './geminiClient.js';

export const CREDIT_STANDARDS = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'server/rules/credit-standards.json'), 'utf8'));

export const SAMPLE_CASES = [
  {
    id: 'rbi_cibil_written_off',
    label: 'India RBI: CIBIL Still Shows "Written Off" 54 Days After SBI Dispute (₹2,400 Penalty Owed!)',
    regime: 'INDIA_RBI',
    bureau: 'TransUnion CIBIL',
    lender: 'State Bank of India',
    errorType: 'CLOSED_LOAN_WRITTEN_OFF',
    daysSinceComplaint: 54,
    bankDelayDays: 38,
    bureauDelayDays: 16,
    loanAmount: 450000,
    hasNocProof: true,
  },
  {
    id: 'rbi_duplicate_nbfc',
    label: 'India RBI: Duplicate NBFC Loan on Experian / CRIF — 41 Days Unresolved (₹1,100 Owed)',
    regime: 'INDIA_RBI',
    bureau: 'Experian India',
    lender: 'Bajaj Finance NBFC',
    errorType: 'DUPLICATE_OR_UNKNOWN_LOAN',
    daysSinceComplaint: 41,
    bankDelayDays: 29,
    bureauDelayDays: 12,
    loanAmount: 180000,
    hasNocProof: true,
  },
  {
    id: 'us_fcra_medical_collection',
    label: 'US FCRA § 611: Equifax Unverified Medical Collection Past 30-Day Window (Mandatory Deletion!)',
    regime: 'US_FCRA',
    bureau: 'Equifax',
    lender: 'Midwest Recovery Collections',
    errorType: 'UNVERIFIED_COLLECTION',
    daysSinceComplaint: 37,
    bankDelayDays: 20,
    bureauDelayDays: 17,
    loanAmount: 1450,
    hasNocProof: true,
  },
];

export async function runStatutoryAudit(input = {}) {
  let d = null;
  if (input.demoId) {
    const sample = SAMPLE_CASES.find((s) => s.id === input.demoId);
    if (!sample) throw new Error('Unknown demo credit case.');
    d = { ...sample };
  } else {
    const lender = String(input.lender || '').trim();
    const bureau = String(input.bureau || 'TransUnion CIBIL').trim();
    if (!lender) throw new Error('Lender / bank / collector name is required.');
    const days = Math.max(0, Number(input.daysSinceComplaint) || 0);
    const bankDelay = Math.max(0, Number(input.bankDelayDays) || Math.round(days * 0.7));
    const bureauDelay = Math.max(0, Number(input.bureauDelayDays) || Math.max(0, days - bankDelay));
    d = {
      regime: input.regime === 'US_FCRA' ? 'US_FCRA' : 'INDIA_RBI',
      bureau,
      lender,
      errorType: String(input.errorType || 'CLOSED_LOAN_WRITTEN_OFF'),
      daysSinceComplaint: days,
      bankDelayDays: bankDelay,
      bureauDelayDays: bureauDelay,
      loanAmount: Number(input.loanAmount) || 0,
      hasNocProof: input.hasNocProof !== false,
    };
  }

  const rights = [];
  let totalCash = 0;
  let currencySymbol = d.regime === 'US_FCRA' ? '$' : '₹';
  let strengthScore = 62;
  let statutoryRule = '';
  let bankShare = 0;
  let bureauShare = 0;

  if (d.regime === 'INDIA_RBI') {
    statutoryRule = 'RBI Master Direction / Compensation Framework (Oct 26, 2023, active Apr 26, 2024)';
    const delayOver30 = Math.max(0, d.daysSinceComplaint - 30);
    totalCash = delayOver30 * 100;
    const bankExcess = Math.max(0, d.bankDelayDays - 21);
    const bureauExcess = Math.max(0, d.bureauDelayDays - 9);
    const totalExcess = bankExcess + bureauExcess || 1;
    bankShare = Math.round((totalCash * bankExcess) / totalExcess);
    bureauShare = Math.max(0, totalCash - bankShare);

    if (delayOver30 > 0) {
      strengthScore = 95;
      rights.push(`MANDATORY RBI ₹100/Calendar-Day Penalty Triggered: ${delayOver30} days beyond 30-day statutory cap = ₹${totalCash.toLocaleString('en-IN')} owed directly to your bank account!`);
      rights.push(`Statutory Liability Split: ${d.lender} (21-day CI SLA) owes ~₹${bankShare.toLocaleString('en-IN')} | ${d.bureau} (9-day CIC SLA) owes ~₹${bureauShare.toLocaleString('en-IN')}.`);
    } else {
      strengthScore = 82;
      rights.push(`Within 30-Day Window (Day ${d.daysSinceComplaint}/30): Serve written dispute today to lock the statutory 21-day bank + 9-day bureau clock. Penalty of ₹100/day starts automatically on Day 31!`);
    }
    rights.push('Automatic Credit to Bank Account: Under RBI rules, banks/CICs must credit ₹100/day compensation within 5 working days of resolution without forcing you to hire a lawyer.');
    rights.push('RBI Integrated Ombudsman (cms.rbi.org.in): Free escalation if bank/CIBIL rejects or ignores your dispute after 30 days.');
  } else {
    statutoryRule = 'US Fair Credit Reporting Act — 15 U.S.C. § 1681i (Section 611) & § 1681s-2';
    const overdue = Math.max(0, d.daysSinceComplaint - 30);
    totalCash = overdue > 0 ? 1000 : 500;
    strengthScore = overdue > 0 ? 94 : 84;
    if (overdue > 0) {
      rights.push(`FCRA 30-Day Statutory Window Violated (${overdue} days overdue): ${d.bureau} MUST immediately delete the unverified tradeline under 15 U.S.C. § 1681i(a)(5).`);
      rights.push('Willful Non-Compliance Statutory Damages: 15 U.S.C. § 1681n provides $100–$1,000 per violation + attorney fees — zero need to pay $99/mo credit-repair subscriptions.');
    } else {
      rights.push(`FCRA § 611 Clock Active (Day ${d.daysSinceComplaint}/30): Demand Method of Verification (MOV) and furnish NOC/settlement proof directly to ${d.bureau} and ${d.lender}.`);
    }
    rights.push('CFPB Direct Portal Escalation: Submitting your § 611 dispute dossier at consumerfinance.gov forces a tracked 15-day executive bureau response.');
  }

  if (d.hasNocProof) {
    strengthScore = Math.min(98, strengthScore + 4);
    rights.push('Strong Documentary Leverage: Attaching your NOC / Zero-Balance Letter / Payment Receipt shifts 100% of regulatory burden onto the lender & bureau.');
  }

  const estimatedCashText = d.regime === 'INDIA_RBI'
    ? `₹${totalCash.toLocaleString('en-IN')} RBI Delay Penalty + Score Rectification`
    : `Up to $${totalCash.toLocaleString('en-US')} FCRA Statutory Leverage + Tradeline Deletion`;
  const grade = strengthScore >= 90 ? 'A' : strengthScore >= 78 ? 'B' : 'C';

  const decision = await runCalibratedDecision({
    prompt: `Credit dispute: ${d.lender} / ${d.bureau}, regime=${d.regime}, error=${d.errorType}, days=${d.daysSinceComplaint}, hasProof=${d.hasNocProof}.`,
    choices: ['IMMEDIATE_PENALTY_AND_OMBUDSMAN', 'STATUTORY_RECTIFICATION_NOTICE', 'DOCUMENTATION_FIRST'],
  });

  return {
    ...d,
    title: `${d.lender} / ${d.bureau} (${d.errorType.replaceAll('_', ' ')})`,
    bankShare,
    bureauShare,
    totalCash,
    currencySymbol,
    estimatedCashText,
    statutoryRule,
    rights,
    strengthScore,
    grade,
    decisionSignal: decision || { choice: d.daysSinceComplaint > 30 ? 'IMMEDIATE_PENALTY_AND_OMBUDSMAN' : 'STATUTORY_RECTIFICATION_NOTICE', confidence: 94 },
    engineUsed: decision ? 'CREDITFIX_STATUTORY_PLUS_GEMINI_DECISION_2' : 'CREDITFIX_STATUTORY_ENGINE',
    rulesVersion: CREDIT_STANDARDS.rulesVersion,
  };
}

export function generateFreeQuickKit({ regime = 'INDIA_RBI', lender = 'Bank', bureau = 'TransUnion CIBIL' }) {
  if (regime === 'US_FCRA') {
    return {
      portalName: 'CFPB Credit Reporting Complaint Portal (15 U.S.C. § 1681i)',
      portalUrl: 'https://www.consumerfinance.gov/complaint/',
      quickNotice: `Subject: Formal FCRA § 611 (15 U.S.C. § 1681i) Reinvestigation & Deletion Demand — ${lender}\n\nDear ${bureau} Consumer Disputes,\nUnder 15 U.S.C. § 1681i, I formally dispute inaccurate reporting by ${lender}. Complete reasonable reinvestigation within 30 calendar days and provide written Method of Verification or immediately delete the tradeline. Failure to comply will be escalated to the CFPB.`,
    };
  }
  return {
    portalName: 'RBI Integrated Ombudsman (CMS Portal) + Nodal Officer',
    portalUrl: 'https://cms.rbi.org.in/',
    quickNotice: `Subject: Formal Credit Data Rectification & RBI ₹100/Day Compensation Notice — ${lender} / ${bureau}\n\nDear Nodal Officer (${lender} & ${bureau}),\nPursuant to RBI Compensation Framework for Delayed Updation/Rectification of Credit Information (effective April 26, 2024), I formally demand immediate correction of my credit report within the 30-day cap (21d CI + 9d CIC) and credit of mandatory ₹100/calendar-day compensation for every day beyond 30 days. Failing resolution, this matter is escalated on cms.rbi.org.in.`,
  };
}
