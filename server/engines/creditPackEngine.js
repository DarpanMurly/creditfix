import { generateStructuredJson } from './geminiClient.js';

export async function generateRecoveryPack(input) {
  const { jurisdiction = 'IN', tier = 'SOLO', targetName = 'Bank / Bureau', refCode = 'SRN-2026-01', claimantName = 'Borrower Name', incidentDate = '2026-11-15', regime = 'INDIA_RBI', claimAmountText = '₹2,400 RBI Penalty + CIBIL Fix' } = input;
  const isIndia = jurisdiction === 'IN';
  const currency = isIndia ? 'INR' : 'USD';
  const unlockPrice = isIndia ? (tier === 'PRIORITY' ? 499 : 199) : (tier === 'PRIORITY' ? 39 : 15);
  const today = new Date().toISOString().slice(0, 10);

  const aiBrief = await generateStructuredJson({
    prompt: `Credit rights specialist advising ${claimantName} on ${targetName} (Ref ${refCode}, filed ${incidentDate}) under ${regime} for ${claimAmountText}. Return JSON with escalationSummary (3 crisp sentences) and tacticalTips (4 specific non-generic tips).`,
    schema: { type: 'object', properties: { escalationSummary: { type: 'string' }, tacticalTips: { type: 'array', items: { type: 'string' } } }, required: ['escalationSummary', 'tacticalTips'] },
  });

  const summary = aiBrief?.escalationSummary || `Send your written statutory dispute simultaneously to both ${targetName}'s Principal Nodal Officer and the credit bureau so neither side can blame the other for breaching the 30-day rectification deadline (${regime}).`;
  const tips = aiBrief?.tacticalTips?.length ? aiBrief.tacticalTips : [
    'Always attach your Loan Closure Letter / NOC / Zero-Balance PDF in the very first email so the 30-day statutory clock cannot be reset.',
    'Explicitly request the RBI ₹100/calendar-day credit to your bank account — bureaus rarely volunteer it unless cited by circular date (Oct 26, 2023).',
    'Escalate to RBI CMS (cms.rbi.org.in) or US CFPB on Day 31 with exact complaint timestamps.',
    'Never pay monthly credit-repair subscriptions — statutory bureau disputes are 100% free by law.',
  ];

  const documents = [
    {
      id: 'statutory-dispute-letter',
      title: '1. Formal Bank & Credit Bureau Statutory Rectification Letter',
      filename: 'statutory-credit-dispute-letter.md',
      category: 'STEP 1 — BUREAU & LENDER',
      content: `# Formal Statutory Credit Report Dispute & Rectification Notice
**Date:** ${today} | **Consumer:** ${claimantName} | **Counterparty:** ${targetName} | **Dispute Ref:** ${refCode} | **Initial Complaint Date:** ${incidentDate}
**Governing Law:** ${isIndia ? 'RBI Master Direction & Compensation Framework for Delayed Updation/Rectification of Credit Information (Oct 26, 2023, active Apr 26, 2024)' : 'US Fair Credit Reporting Act — 15 U.S.C. § 1681i (Section 611) & § 1681s-2'}

To: Principal Nodal Officer / Credit Disputes Department, ${targetName}

1. **Inaccurate Reporting:** My credit file reflects an erroneous / outdated tradeline status linked to ${targetName} (Ref: ${refCode}).
2. **Statutory Rectification Demand:** Update and correct the account across all 4 credit bureaus (CIBIL, Experian, Equifax, CRIF / US Big 3) immediately and issue written confirmation.
3. **Statutory Compensation / Penalty Claim:** ${claimAmountText}. ${isIndia ? 'Under RBI rules, every calendar day beyond 30 days (21d CI + 9d CIC) attracts mandatory ₹100/day compensation credited directly to my bank account within 5 working days.' : 'Under 15 U.S.C. § 1681i(a)(5), any item not verified within 30 days must be permanently deleted; willful failure triggers § 1681n statutory damages ($100–$1,000) plus attorney fees.'}

Signed,
${claimantName}`,
    },
    {
      id: 'rbi-100-day-penalty-demand',
      title: '2. RBI ₹100/Day Delay Compensation / FCRA § 611 Deletion Demand',
      filename: 'penalty-and-deletion-demand.md',
      category: 'PENALTY DEMAND',
      content: `# Statutory Delay Penalty & Mandatory Correction Demand
**Ref:** ${refCode} | **Claimant:** ${claimantName} | **Target:** ${targetName} | **Claim:** ${claimAmountText}

${summary}

## Tactical Playbook
${tips.map((t, i) => `${i + 1}. ${t}`).join('\n')}

## Copy-Paste Follow-Up If Bureau Blames the Bank (or Vice Versa)
> "Under the RBI Compensation Framework (effective April 26, 2024), liability between the Credit Institution (21-day SLA) and Credit Information Company (9-day SLA) is apportioned internally — it is NOT the complainant's responsibility to chase both sides. Please remit the statutory ₹100/day penalty (${claimAmountText}) to my account and confirm full bureau sync within 5 working days prior to RBI CMS Ombudsman filing."`,
    },
    {
      id: 'ombudsman-cfpb-petition',
      title: '3. Copy-Paste RBI CMS Ombudsman / US CFPB Complaint Dossier',
      filename: 'regulator-ombudsman-petition.md',
      category: 'REGULATOR FILING',
      content: `# Regulator Filing Dossier — ${targetName} (${refCode})
**Submit at:** ${isIndia ? 'https://cms.rbi.org.in/ (RBI Integrated Ombudsman Scheme 2021)' : 'https://www.consumerfinance.gov/complaint/ (CFPB Credit Reporting)'}

- **Complainant:** ${claimantName}
- **Regulated Entity:** ${targetName}
- **Original Dispute Date & Ref:** ${incidentDate} / ${refCode}
- **Relief Sought:** Immediate credit report correction across all bureaus + statutory compensation (${claimAmountText}).
- **Portal Summary Box (Copy-Paste):**
  "Despite filing a documented credit-report error dispute on ${incidentDate} (Ref: ${refCode}) with supporting proof, ${targetName} failed to rectify my credit record within the mandatory 30-day statutory cap. Requesting immediate regulatory order for full correction and payment of mandatory delay compensation (${claimAmountText})."`,
    },
    {
      id: 'mov-rebuttal-script',
      title: '4. Method-of-Verification (MOV) & "Settled vs Closed" Rebuttal',
      filename: 'mov-and-settled-rebuttal.md',
      category: 'ANTI-STALL REBUTTAL',
      content: `# Rebuttal to Automated "Verified as Accurate" Bureau Replies
**Consumer:** ${claimantName} | **Ref:** ${refCode} | **Date:** ${today}

Dear Disputes Escalation Desk,
Your generic "verified as reported" response fails to provide the underlying Method of Verification (MOV) required by law. Please supply within 7 days:
1. The exact name, contact details, and verification document relied upon from ${targetName}.
2. Updated DPD / Asset Classification feed date transmitted to CIBIL/Experian/Equifax/CRIF.
3. Written explanation for why my attached NOC / payment proof was disregarded.`,
    },
    {
      id: 'evidence-checklist',
      title: '5. NOC, Dispute Timestamp & Bank-Credit Evidence Bundle Checklist',
      filename: 'credit-dispute-evidence-checklist.md',
      category: 'EVIDENCE PACK',
      content: `# CreditFix Evidence Bundle — ${refCode}
Combine these 5 files into one clean PDF before submitting to ${targetName} or RBI CMS / CFPB:
1. **Highlighted Credit Report PDF** showing the inaccurate account, DPD grid, or "Written Off / Settled" tag.
2. **Proof of Closure / Payment** (Bank NOC, Zero-Balance Certificate, UTR/NEFT receipt, or settlement release).
3. **Timestamped First Complaint Proof** (CIBIL Control Number / SRN email dated ${incidentDate} — proves the 30-day clock!).
4. **Copy of Step 1 Formal Notice** dated ${today}.
5. **Cancelled Cheque / Bank Account Details** so RBI ₹100/day penalty credit can be wired directly without delay.`,
    },
  ];

  return { pack: { escalationSummary: summary, tacticalTips: tips, documents }, unlockPrice, currency, engineUsed: aiBrief ? 'GEMINI_35_FLASH_LITE_PLUS_CREDITFIX' : 'STATUTORY_CREDITFIX_ENGINE' };
}
