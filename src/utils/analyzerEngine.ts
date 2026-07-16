export interface ExtractedLoanData {
  principal: number;
  interestRate: number;
  tenureMonths: number;
  emi: number;
  prepaymentCharge: string;
  lateFee: string;
  rawText: string;
}

export interface FlaggedClause {
  id: string;
  name: string;
  severity: 'high' | 'medium' | 'low';
  text: string;
  explanation: string;
}

export interface RiskBreakdown {
  rateRisk: number;
  prepayRisk: number;
  legalRisk: number;
  dtiRisk: number;
}

export interface RiskAnalysisResult {
  score: number; // 0 - 100
  category: 'SAFE' | 'MODERATE' | 'PREDATORY';
  extractedData: ExtractedLoanData;
  flaggedClauses: FlaggedClause[];
  breakdown: RiskBreakdown;
  explainability: string[];
}

export interface FinancialProfile {
  monthlyIncome: number;
  expenses: number;
  existingEmis: number;
  savings: number;
  dependents: number;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  type: 'action' | 'warning' | 'success';
}

// Heuristic parser utilizing regex
export function parseLoanDocument(text: string): ExtractedLoanData {
  const cleanText = text.replace(/,/g, '');

  // Extract Principal
  let principal = 0;
  const principalRegexes = [
    /PRINCIPAL AMOUNT:\s*(?:₹|Rs\.?)?\s*(\d+)/i,
    /principal\s+amount\s+of\s*(?:₹|Rs\.?)?\s*(\d+)/i,
    /(?:₹|Rs\.?)\s*(\d+)\s*(?:principal|loan)/i,
    /₹\s*(\d+)/i
  ];
  for (const regex of principalRegexes) {
    const match = cleanText.match(regex);
    if (match && match[1]) {
      principal = parseFloat(match[1]);
      break;
    }
  }

  // Extract Interest Rate
  let interestRate = 0;
  const rateRegexes = [
    /ANNUAL INTEREST RATE:\s*([\d.]+)\s*%/i,
    /interest\s+rate\s+of\s*([\d.]+)\s*%/i,
    /rate\s*:\s*([\d.]+)\s*%/i,
    /([\d.]+)\s*%\s*(?:interest|rate)/i,
    /([\d.]+)\s*%/
  ];
  for (const regex of rateRegexes) {
    const match = cleanText.match(regex);
    if (match && match[1]) {
      interestRate = parseFloat(match[1]);
      break;
    }
  }

  // Extract Tenure (Months)
  let tenureMonths = 12;
  const tenureRegexes = [
    /LOAN TENURE:\s*(\d+)\s*Months/i,
    /tenure\s*:\s*(\d+)\s*Months/i,
    /duration\s*:\s*(\d+)\s*Months/i,
    /(\d+)\s*months/i,
    /(\d+)\s*year/i
  ];
  for (const regex of tenureRegexes) {
    const match = cleanText.match(regex);
    if (match && match[1]) {
      const val = parseInt(match[1]);
      if (regex.toString().includes('year')) {
        tenureMonths = val * 12;
      } else {
        tenureMonths = val;
      }
      break;
    }
  }

  // Extract Prepayment Policy
  let prepaymentCharge = '0%';
  const prepayRegexes = [
    /prepayment\s+charges?:\s*([^\n\r.]+)/i,
    /prepayment\s+penalty:\s*([^\n\r.]+)/i,
    /prepayment\s+charge\s+of\s*([^\n\r.]+)/i,
    /prepayment\s+is\s+([^\n\r.]+)/i
  ];
  for (const regex of prepayRegexes) {
    const match = text.match(regex);
    if (match && match[1]) {
      prepaymentCharge = match[1].trim();
      break;
    }
  }

  // Extract Late Fees
  let lateFee = '₹200';
  const lateRegexes = [
    /late\s+payment\s+charge:\s*([^\n\r.]+)/i,
    /late\s+fee\s+of\s*([^\n\r.]+)/i,
    /late\s+payment\s+penalty:\s*([^\n\r.]+)/i,
    /late\s+fee:\s*([^\n\r.]+)/i
  ];
  for (const regex of lateRegexes) {
    const match = text.match(regex);
    if (match && match[1]) {
      lateFee = match[1].trim();
      break;
    }
  }

  // Calculate EMI if not explicitly parsed
  let emi = 0;
  const emiRegex = /EMI\s*(?:payments\s+of)?\s*(?:₹|Rs\.?)?\s*([0-9,]+)/i;
  const emiMatch = cleanText.match(emiRegex);
  if (emiMatch && emiMatch[1]) {
    emi = parseFloat(emiMatch[1]);
  } else if (principal > 0 && interestRate > 0 && tenureMonths > 0) {
    // Standard EMI formula: P * r * (1 + r)^n / ((1 + r)^n - 1)
    const monthlyRate = interestRate / 12 / 100;
    emi = Math.round(
      (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
        (Math.pow(1 + monthlyRate, tenureMonths) - 1)
    );
  }

  return {
    principal: principal || 100000,
    interestRate: interestRate || 10,
    tenureMonths: tenureMonths || 12,
    emi: emi || 9000,
    prepaymentCharge,
    lateFee,
    rawText: text
  };
}

// Weighted risk scoring engine
export function calculateRiskScore(
  data: ExtractedLoanData,
  profile: FinancialProfile
): RiskAnalysisResult {
  const flaggedClauses: FlaggedClause[] = [];
  const explainability: string[] = [];

  let rateRisk = 0;
  let prepayRisk = 0;
  let legalRisk = 0;
  let dtiRisk = 0;

  // 1. Interest Rate Risk Evaluation
  if (data.interestRate > 24) {
    rateRisk = 50;
    flaggedClauses.push({
      id: 'rate_usurious',
      name: 'Usurious Interest Rate',
      severity: 'high',
      text: `Interest rate of ${data.interestRate}%`,
      explanation: 'The interest rate exceeds standard market limits for credit. This is considered predatory and will cause severe long-term debt trapping.'
    });
    explainability.push(`Extremely high interest rate of ${data.interestRate}% adds 50 points to the risk score.`);
  } else if (data.interestRate > 15) {
    rateRisk = 25;
    flaggedClauses.push({
      id: 'rate_high',
      name: 'High Interest Rate',
      severity: 'medium',
      text: `Interest rate of ${data.interestRate}%`,
      explanation: 'The interest rate is significantly higher than public banking rates, characteristic of online instant credit and high-cost NBFCs.'
    });
    explainability.push(`High interest rate of ${data.interestRate}% adds 25 points to the risk score.`);
  } else {
    rateRisk = 5;
    explainability.push(`Fair interest rate of ${data.interestRate}% adds only 5 points to the risk score.`);
  }

  // 2. Prepayment Risk Evaluation
  const prepayLower = data.prepaymentCharge.toLowerCase();
  if (prepayLower.includes('forbidden') || prepayLower.includes('prohibited') || prepayLower.includes('lock-in')) {
    prepayRisk = 30;
    flaggedClauses.push({
      id: 'prepay_blocked',
      name: 'Prepayment Prohibited',
      severity: 'high',
      text: data.prepaymentCharge,
      explanation: 'Borrowers are forced to pay interest for the full term even if they settle early, blocking opportunities to reduce debt.'
    });
    explainability.push('Forbidden prepayment policy adds 30 points to the risk score.');
  } else if (prepayLower.includes('charge') || prepayLower.includes('%') && !prepayLower.startsWith('0%')) {
    prepayRisk = 15;
    flaggedClauses.push({
      id: 'prepay_fee',
      name: 'Prepayment Penalty Fee',
      severity: 'medium',
      text: data.prepaymentCharge,
      explanation: 'Charging a fee to pay off debt early discourages responsible debt repayment.'
    });
    explainability.push(`Prepayment fee of (${data.prepaymentCharge}) adds 15 points to the risk score.`);
  } else {
    prepayRisk = 0;
    explainability.push('Zero prepayment penalty lowers the risk rating.');
  }

  // 3. Legal & Miscellaneous Clause Flags
  const textLower = data.rawText.toLowerCase();

  if (textLower.includes('unilateral') || textLower.includes('modify') && textLower.includes('without prior')) {
    legalRisk += 20;
    flaggedClauses.push({
      id: 'legal_unilateral',
      name: 'Unilateral Contract Modification',
      severity: 'high',
      text: 'Lender reserves the right to modify terms unilaterally...',
      explanation: 'The lender can change the interest rate, tenure, or penalties at any time without your consent, leaving you legally unprotected.'
    });
    explainability.push('Presence of Unilateral Contract Modification clause adds 20 points.');
  }

  if (textLower.includes('arbitration') && (textLower.includes('waive') || textLower.includes('class-action') || textLower.includes('class action'))) {
    legalRisk += 15;
    flaggedClauses.push({
      id: 'legal_arbitration_waiver',
      name: 'Class Action & Jury Trial Waiver',
      severity: 'high',
      text: 'Borrower hereby waives all rights to join class-action lawsuit...',
      explanation: 'Forces all disputes into private, lender-funded arbitration tribunals, stripping away your constitutional right to court trials.'
    });
    explainability.push('Class-action waiver and forced arbitration adds 15 points.');
  }

  if (textLower.includes('seychelles') || textLower.includes('offshore') || textLower.includes('island')) {
    legalRisk += 15;
    flaggedClauses.push({
      id: 'legal_jurisdiction',
      name: 'Offshore Legal Jurisdiction',
      severity: 'high',
      text: 'Governed by the laws of offshore territory...',
      explanation: 'Agreement disputes are mapped to legal frameworks outside domestic regulatory controls, making court representation virtually impossible.'
    });
    explainability.push('Offshore legal jurisdiction clause adds 15 points.');
  }

  if (textLower.includes('withdrawals') || textLower.includes('multiple smaller amounts') || textLower.includes('link') && textLower.includes('bank account')) {
    legalRisk += 15;
    flaggedClauses.push({
      id: 'legal_withdrawals',
      name: 'Automated Account Sweeping',
      severity: 'high',
      text: 'authorization to initiate automated recurring withdrawals...',
      explanation: 'Grants the lender full direct access to sweep funds from any linked bank account, which can empty emergency balances without notice.'
    });
    explainability.push('Automated bank sweeps authorization clause adds 15 points.');
  }

  // 4. Debt-to-Income (DTI) & Affordability Risk Impact
  if (profile.monthlyIncome > 0) {
    const totalEmi = profile.existingEmis + data.emi;
    const dtiRatio = (totalEmi / profile.monthlyIncome) * 100;

    if (dtiRatio > 55) {
      dtiRisk = 40;
      flaggedClauses.push({
        id: 'dti_dangerous',
        name: 'Critical Debt-to-Income (DTI)',
        severity: 'high',
        text: `DTI Ratio will hit ${Math.round(dtiRatio)}%`,
        explanation: 'Your debt obligations would exceed 55% of your income, leaving insufficient cash flow for essential monthly living expenses.'
      });
      explainability.push(`A critical DTI ratio of ${Math.round(dtiRatio)}% adds 40 points to the risk score.`);
    } else if (dtiRatio > 36) {
      dtiRisk = 20;
      flaggedClauses.push({
        id: 'dti_elevated',
        name: 'Elevated Debt-to-Income (DTI)',
        severity: 'medium',
        text: `DTI Ratio will hit ${Math.round(dtiRatio)}%`,
        explanation: 'Your DTI ratio is above the healthy 36% limit. Taking this loan reduces your financial margin of safety.'
      });
      explainability.push(`An elevated DTI ratio of ${Math.round(dtiRatio)}% adds 20 points.`);
    } else {
      explainability.push(`Safe DTI ratio of ${Math.round(dtiRatio)}% provides a solid financial buffer.`);
    }
  } else {
    explainability.push('No financial profile available to calculate DTI impact; assuming baseline risk.');
  }

  // Sum weights, cap at 100
  let totalScore = Math.max(10, Math.min(100, rateRisk + prepayRisk + legalRisk + dtiRisk));

  let category: 'SAFE' | 'MODERATE' | 'PREDATORY' = 'SAFE';
  if (totalScore > 65) {
    category = 'PREDATORY';
  } else if (totalScore > 30) {
    category = 'MODERATE';
  }

  return {
    score: totalScore,
    category,
    extractedData: data,
    flaggedClauses,
    breakdown: {
      rateRisk,
      prepayRisk,
      legalRisk: Math.min(50, legalRisk), // cap UI breakout
      dtiRisk
    },
    explainability
  };
}

// Generate recommendations based on the analysis results
export function generateRecommendations(
  analysis: RiskAnalysisResult,
  profile: FinancialProfile
): Recommendation[] {
  const list: Recommendation[] = [];

  const totalEmi = profile.existingEmis + analysis.extractedData.emi;
  const dti = profile.monthlyIncome > 0 ? (totalEmi / profile.monthlyIncome) * 100 : 0;
  const savingsMonths = profile.expenses > 0 ? profile.savings / profile.expenses : 0;

  // Recommendation 1: Overall Document Safety Action
  if (analysis.category === 'PREDATORY') {
    list.push({
      id: 'rec_document_safety',
      title: 'Do Not Sign This Agreement',
      description: 'The agreement contains high-severity legal traps, an extremely high interest rate, and terms that restrict prepayment. Look for alternative lenders regulated by official banking frameworks.',
      type: 'warning'
    });
  } else if (analysis.category === 'MODERATE') {
    list.push({
      id: 'rec_document_safety',
      title: 'Negotiate Prepayment and Modification Clauses',
      description: 'Negotiate to remove the prepayment penalty and demand an amendment stating that no terms can be modified unilaterally by the lender.',
      type: 'action'
    });
  } else {
    list.push({
      id: 'rec_document_safety',
      title: 'Agreement is Transparent',
      description: 'The loan parameters represent standard bank structures. Ensure you keep copies of all digitally signed papers.',
      type: 'success'
    });
  }

  // Recommendation 2: DTI Impact
  if (dti > 50) {
    list.push({
      id: 'rec_dti_action',
      title: 'Consolidate High-Interest Debts First',
      description: `Your debt payments will consume ${Math.round(dti)}% of your income. Do not take new loans. Instead, pay down existing high-interest EMIs.`,
      type: 'warning'
    });
  } else if (dti > 36) {
    list.push({
      id: 'rec_dti_action',
      title: 'Refinance Current Debts',
      description: 'Your monthly EMI obligations are higher than recommended. Consider extending tenure on existing loans to lower monthly EMI burden before accepting new funds.',
      type: 'action'
    });
  } else {
    list.push({
      id: 'rec_dti_action',
      title: 'Comfortable Borrowing Buffer Available',
      description: `Your monthly EMIs represent a healthy ${Math.round(dti)}% of your income, which leaves room for investment or additional savings.`,
      type: 'success'
    });
  }

  // Recommendation 3: Savings runway
  if (savingsMonths < 3) {
    list.push({
      id: 'rec_savings_runway',
      title: 'Build Emergency Fund Runway',
      description: `Your current savings cover less than ${Math.round(savingsMonths)} months of expenses. Prioritize savings to cover at least 3-6 months of expenses before paying down extra debt.`,
      type: 'action'
    });
  } else {
    list.push({
      id: 'rec_savings_runway',
      title: 'Robust Emergency Buffer',
      description: 'You have a healthy emergency savings reserve. This provides a strong defense against sudden income loss or health expenses.',
      type: 'success'
    });
  }

  // Recommendation 4: Dispute clause action
  const legalTrapCount = analysis.flaggedClauses.filter(c => c.id.startsWith('legal_')).length;
  if (legalTrapCount > 0) {
    list.push({
      id: 'rec_legal_trap',
      title: 'Ask to Strike Forced Arbitration Clauses',
      description: 'Request the lender to modify the agreement to resolve disputes through local consumer courts instead of forced offshore arbitration.',
      type: 'action'
    });
  }

  // Ensure we return 4-6 items as requested
  if (list.length < 4) {
    list.push({
      id: 'rec_budget_control',
      title: 'Implement 50/30/20 Budget Rule',
      description: 'Direct 50% of income to Needs (EMI, bills), 30% to Wants, and 20% to Savings and debt paydown to optimize financial health.',
      type: 'action'
    });
  }

  return list;
}
