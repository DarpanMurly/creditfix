const GUIDES = {
  'rbi-100-rupees-per-day-cibil-dispute-compensation-rule': {
    title: 'RBI ₹100/Day CIBIL Dispute Compensation Rule (2026 Guide + Free Calculator)',
    description: 'How to claim mandatory ₹100 per calendar day from your bank and CIBIL/Experian/Equifax/CRIF if a credit report dispute takes more than 30 days under RBI rules.',
    h1: 'RBI ₹100/Day CIBIL & Credit Report Delay Rule: How to Claim Your Penalty',
    intro: 'Effective April 26, 2024, the Reserve Bank of India mandates ₹100 per calendar day compensation whenever a bank (21-day SLA) and credit bureau (9-day SLA) exceed 30 total calendar days to resolve a credit-report error.',
    bullets: [
      '21-Day Credit Institution SLA: Banks and NBFCs have 21 calendar days from bureau notification to confirm and push corrected loan data.',
      '9-Day Credit Bureau SLA: CIBIL, Experian, Equifax, and CRIF High Mark have 9 calendar days to reflect the correction.',
      'Automatic ₹100/Day Payout: From Day 31 onward, the delaying entity owes ₹100/day credited straight to your bank account within 5 working days of resolution.',
      'Free Escalation: File on cms.rbi.org.in (RBI Integrated Ombudsman) if your dispute stalls past 30 days.',
    ],
    faq: [
      { q: 'Does the ₹100/day rule apply to CIBIL, Experian, Equifax, and CRIF?', a: 'Yes. The RBI Compensation Framework applies to all four licensed Credit Information Companies (CICs) in India and all regulated banks and NBFCs.' },
      { q: 'How is the penalty split between the bank and CIBIL?', a: 'If the bank exceeds 21 days and CIBIL exceeds 9 days, each pays ₹100/day for its own excess delay days beyond the 30-day cap.' },
    ],
  },
  'us-fcra-611-30-day-credit-dispute-deletion-letter': {
    title: 'US FCRA Section 611 30-Day Credit Dispute & Deletion Guide (No $99/mo Subscription)',
    description: 'Use 15 U.S.C. § 1681i (FCRA Section 611) to force Equifax, Experian, and TransUnion to verify or delete inaccurate tradelines within 30 days — zero monthly fees.',
    h1: 'FCRA Section 611 (15 U.S.C. § 1681i): Force 30-Day Deletion Without $99/mo Agencies',
    intro: 'Under federal law, credit bureaus must complete a reasonable reinvestigation within 30 days of receiving your dispute and permanently delete any item the furnisher cannot verify.',
    bullets: [
      'Zero Monthly Subscriptions Needed: Credit-repair agencies legally cannot do anything you cannot send yourself under FCRA § 611.',
      'Method of Verification (MOV): If a bureau replies "verified," demand the exact MOV details under 15 U.S.C. § 1681i(a)(7).',
      'CFPB Leverage: Filing a documented CFPB complaint triggers executive-level bureau review within 15 days.',
    ],
    faq: [
      { q: 'What happens if Equifax or TransUnion misses the 30-day FCRA deadline?', a: 'They must immediately delete the disputed item, and willful non-compliance exposes them to $100–$1,000 statutory damages per violation under 15 U.S.C. § 1681n.' },
    ],
  },
};

export function renderSeoGuideHtml(slug, origin) {
  const g = GUIDES[slug];
  if (!g) return null;
  const canonical = `${origin}/guides/${slug}`;
  const faqSchema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: g.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="google-site-verification" content="KuQi7L92Hg_wSSkpNcxzSD2WLmTDtTCjH25ZDX73IFg"/><title>${g.title}</title><meta name="description" content="${g.description}"/><link rel="canonical" href="${canonical}"/><meta property="og:title" content="${g.title}"/><meta property="og:description" content="${g.description}"/><meta property="og:image" content="${origin}/og-card.jpg"/><script type="application/ld+json">${JSON.stringify(faqSchema)}</script><style>body{font-family:Inter,system-ui,sans-serif;background:#080c14;color:#e2e8f0;max-width:780px;margin:0 auto;padding:36px 20px;line-height:1.7}a{color:#34d399}h1{font-size:2rem;line-height:1.25;color:#fff}h2{color:#6ee7b7;margin-top:2rem}.cta{display:inline-block;margin-top:20px;padding:12px 22px;background:#10b981;color:#052e16;font-weight:700;border-radius:10px;text-decoration:none}li{margin:10px 0}</style></head><body><p><a href="${origin}/">← Back to CreditFix Free Calculator</a></p><h1>${g.h1}</h1><p>${g.intro}</p><h2>Key Statutory Rules</h2><ul>${g.bullets.map((b) => `<li>${b}</li>`).join('')}</ul><h2>Frequently Asked Questions</h2>${g.faq.map((f) => `<h3>${f.q}</h3><p>${f.a}</p>`).join('')}<a class="cta" href="${origin}/?utm_source=seo_guide">Run Free CreditFix ₹100/Day & FCRA Audit →</a></body></html>`;
}
