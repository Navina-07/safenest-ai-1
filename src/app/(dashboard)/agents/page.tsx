'use client';

import React, { useState } from 'react';
import { useAppState } from '@/context/AppStateContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { 
  Bot, 
  ShieldAlert, 
  Coins, 
  Activity, 
  PiggyBank, 
  Scale, 
  CheckCircle2, 
  ArrowRight,
  TrendingUp,
  UserCheck,
  Info
} from 'lucide-react';
import Link from 'next/link';

export default function AgentsPage() {
  const { profile, activeAnalysis, t } = useAppState();
  const [activeTab, setActiveTab] = useState<'loan' | 'debt' | 'budget' | 'savings' | 'risk'>('loan');

  // Math for formulas
  const income = profile.monthlyIncome;
  const expenses = profile.expenses;
  const existingEmis = profile.existingEmis;
  const savings = profile.savings;
  const scannedEmi = activeAnalysis ? activeAnalysis.extractedData.emi : 0;
  const totalEmi = existingEmis + scannedEmi;
  const dti = income > 0 ? Math.round((totalEmi / income) * 100) : 0;
  const savingsMonths = expenses > 0 ? Math.round((savings / expenses) * 10) / 10 : 0;

  // 1. LOAN STRUCTURING AGENT REPORT
  const getLoanAgentReport = () => {
    if (activeAnalysis) {
      const data = activeAnalysis.extractedData;
      const isHighRate = data.interestRate > 15;
      return (
        <div className="space-y-4 font-sans">
          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/10">
            <UserCheck size={18} className="text-blue-500" />
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Active Document Audit Focus: {data.principal.toLocaleString()} at {data.interestRate}% interest</span>
          </div>
          
          <div className="space-y-3.5 text-xs text-slate-650 dark:text-slate-350 leading-relaxed">
            <p>
              I have analyzed your scanned loan agreement text. The annual interest rate of <strong className="text-slate-800 dark:text-slate-100">{data.interestRate}%</strong> is {isHighRate ? 'extremely high and outside public lending averages. This indicates a high-cost consumer credit product.' : 'within standard banking lines.'}
            </p>
            <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wide mt-4">Structural Tenancy Optimization:</h4>
            <ul className="list-disc pl-4 space-y-1.5">
              <li>
                <strong>Tenure impact:</strong> Compounding interest over {data.tenureMonths} months will cost you a total of <strong>₹{Math.round((data.emi * data.tenureMonths) - data.principal).toLocaleString()}</strong> in interest alone.
              </li>
              {isHighRate && (
                <li>
                  <strong>High rate hazard:</strong> Because interest is calculated daily/monthly at high rates, we advise prepaying early. However, note that prepayment is flagged as: <span className="text-amber-500 font-semibold">{data.prepaymentCharge}</span>.
                </li>
              )}
              <li>
                <strong>DTI load factor:</strong> This loan adds <strong>₹{data.emi.toLocaleString()}</strong> to your monthly bills, raising your DTI from {Math.round((existingEmis / income) * 100)}% to {dti}%.
              </li>
            </ul>
          </div>
        </div>
      );
    }
    return (
      <div className="text-xs text-slate-500 space-y-2.5">
        <p>No active loan document is currently analyzed. Here is a baseline recommendation based on your financial inputs:</p>
        <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/10">
          <span className="text-[10px] font-bold text-slate-400 block mb-1">RECOMMENDED MAXIMUM LOAN AMOUNT</span>
          <span className="text-lg font-bold text-slate-700 dark:text-slate-350">₹{(income * 10).toLocaleString()}</span>
          <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
            Based on your monthly income of ₹{income.toLocaleString()} and EMIs of ₹{existingEmis.toLocaleString()}, we advise keeping total borrowing below 10x monthly net to ensure safety.
          </p>
        </div>
      </div>
    );
  };

  // 2. DEBT PAYDOWN AGENT REPORT
  const getDebtAgentReport = () => {
    const activeDebtsCount = existingEmis > 0 ? 1 : 0 + (activeAnalysis ? 1 : 0);
    return (
      <div className="space-y-4 text-xs leading-relaxed text-slate-650 dark:text-slate-350">
        <p>
          Your total monthly debt service load is <strong>₹{totalEmi.toLocaleString()}</strong>, which represents <strong>{dti}%</strong> of your monthly net income.
        </p>

        <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wide mt-4">Debt Reduction Strategy Recommendations:</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950/20 space-y-2">
            <span className="font-bold text-slate-800 dark:text-slate-200 block">Debt Avalanche Method</span>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">
              Direct all extra cash reserves to pay off the loan with the highest interest rate (e.g. {activeAnalysis && activeAnalysis.extractedData.interestRate > 10 ? 'Scanned Loan' : 'Credit Card EMI'}). This minimizes total interest paid.
            </p>
          </div>
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950/20 space-y-2">
            <span className="font-bold text-slate-800 dark:text-slate-200 block">Debt Snowball Method</span>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">
              Pay off the smallest outstanding loan balance first. This builds quick psychological momentum as you eliminate individual accounts.
            </p>
          </div>
        </div>

        {dti > 40 && (
          <div className="p-3.5 rounded-xl border border-red-500/20 bg-red-500/5 text-red-650 dark:text-red-400 flex items-start gap-3">
            <ShieldAlert size={16} className="shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold">Debt Stress Hazard Detected</span>
              <p className="text-[11px] font-sans">
                Your DTI ratio is above 40%. Do not acquire new lines of credit. Focus completely on refinancing existing debt, extending tenures, or negotiating settlements.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  // 3. BUDGET OPTIMIZER REPORT
  const getBudgetAgentReport = () => {
    // 50/30/20 rule calculation
    const needsLimit = Math.round(income * 0.50);
    const wantsLimit = Math.round(income * 0.30);
    const savingsLimit = Math.round(income * 0.20);

    const actualNeeds = expenses + totalEmi;

    return (
      <div className="space-y-4 text-xs leading-relaxed text-slate-650 dark:text-slate-350">
        <p>
          Using the popular <strong className="text-slate-800 dark:text-slate-100">50/30/20 Budgeting framework</strong>, we split your ₹{income.toLocaleString()} income into target buckets:
        </p>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3 rounded-xl border border-slate-150 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/10">
            <span className="block text-[10px] text-slate-500 font-bold uppercase">Needs (50%)</span>
            <span className="block font-bold text-slate-800 dark:text-slate-200">₹{needsLimit.toLocaleString()}</span>
          </div>
          <div className="p-3 rounded-xl border border-slate-150 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/10">
            <span className="block text-[10px] text-slate-500 font-bold uppercase">Wants (30%)</span>
            <span className="block font-bold text-slate-800 dark:text-slate-200">₹{wantsLimit.toLocaleString()}</span>
          </div>
          <div className="p-3 rounded-xl border border-slate-150 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/10">
            <span className="block text-[10px] text-slate-500 font-bold uppercase">Savings (20%)</span>
            <span className="block font-bold text-slate-800 dark:text-slate-200">₹{savingsLimit.toLocaleString()}</span>
          </div>
        </div>

        <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wide mt-4">Actual Needs Analysis:</h4>
        <p>
          Your actual fixed expenses + total EMIs sum to <strong>₹{actualNeeds.toLocaleString()}</strong>, which consumes <strong>{Math.round((actualNeeds / income) * 100)}%</strong> of your income.
        </p>

        {actualNeeds > needsLimit ? (
          <div className="p-3.5 rounded-xl border border-amber-500/20 bg-amber-500/5 text-amber-650 dark:text-amber-400 flex items-start gap-3">
            <Info size={16} className="shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold">Fixed Costs Exceed 50% Limit</span>
              <p className="text-[11px] font-sans">
                Your needs consume {Math.round((actualNeeds / income) * 100)}% of your income. To balance this budget, you must reduce discretionary spending (Wants) to below 15% and pause extra savings.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-650 dark:text-emerald-400 flex items-start gap-3">
            <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold">Healthy Cost Allocation</span>
              <p className="text-[11px] font-sans">
                Your fixed costs are within the healthy 50% limit. You have a solid cash buffer remaining to direct towards investments or early debt payoffs.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  // 4. EMERGENCY SAVINGS AGENT REPORT
  const getSavingsAgentReport = () => {
    const emergencyTarget3 = expenses * 3;
    const emergencyTarget6 = expenses * 6;

    return (
      <div className="space-y-4 text-xs leading-relaxed text-slate-650 dark:text-slate-350">
        <p>
          Your emergency cash reserve is <strong>₹{savings.toLocaleString()}</strong>. Comparing this against monthly living expenses (₹{expenses.toLocaleString()}) gives a safety runway of:
        </p>

        <div className="flex items-baseline gap-3">
          <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-display">{savingsMonths}</span>
          <span className="text-slate-500">months of runway cover</span>
        </div>

        <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wide mt-4">Emergency Targets:</h4>
        <ul className="space-y-2">
          <li className="flex justify-between border-b border-slate-100 dark:border-slate-900 pb-1">
            <span>3-Month Safety Target (Conservative)</span>
            <strong className="text-slate-800 dark:text-slate-200">₹{emergencyTarget3.toLocaleString()}</strong>
          </li>
          <li className="flex justify-between border-b border-slate-100 dark:border-slate-900 pb-1">
            <span>6-Month Stability Target (Robust)</span>
            <strong className="text-slate-800 dark:text-slate-200">₹{emergencyTarget6.toLocaleString()}</strong>
          </li>
        </ul>

        {savingsMonths < 3 ? (
          <div className="p-3.5 rounded-xl border border-amber-500/20 bg-amber-500/5 text-amber-650 dark:text-amber-400 flex items-start gap-3">
            <Info size={16} className="shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold">Build Emergencies Reserves first</span>
              <p className="text-[11px] font-sans">
                You have less than 3 months of emergency reserves. Before paying down any low-interest debt early, prioritize saving until you reach a ₹{emergencyTarget3.toLocaleString()} balance.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-650 dark:text-emerald-400 flex items-start gap-3">
            <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold">Runway is Fully Covered</span>
              <p className="text-[11px] font-sans">
                Your emergency fund is healthy! You can aggressively redirect any extra monthly cash savings to pay down existing high-cost debts.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  // 5. LEGAL RISK AUDITOR REPORT
  const getRiskAgentReport = () => {
    if (activeAnalysis && activeAnalysis.flaggedClauses.length > 0) {
      return (
        <div className="space-y-4 text-xs leading-relaxed text-slate-650 dark:text-slate-350">
          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-red-500/5 border border-red-500/10">
            <ShieldAlert size={18} className="text-red-500" />
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Contract Scanned: {activeAnalysis.flaggedClauses.length} severe legal traps flagged
            </span>
          </div>

          <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wide mt-4">Audited Clause Risk Assessments:</h4>
          <div className="space-y-3.5">
            {activeAnalysis.flaggedClauses.map((clause, idx) => (
              <div key={idx} className="p-3.5 rounded-xl border border-slate-150 dark:border-slate-900 bg-white dark:bg-slate-950/20 space-y-1.5">
                <div className="flex items-center justify-between">
                  <strong className="text-slate-800 dark:text-slate-200">{clause.name}</strong>
                  <span className="text-[8px] font-bold px-2 py-0.5 rounded-full bg-red-500/15 text-red-500 uppercase">{clause.severity}</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans italic p-2 rounded bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-900/30">
                  {clause.text}
                </p>
                <p className="text-[11px]">
                  {clause.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return (
      <div className="text-xs text-slate-500 space-y-2">
        <p>No active loan document is currently analyzed, or no legal clauses were flagged.</p>
        <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/10 flex items-start gap-3">
          <CheckCircle2 size={16} className="text-emerald-500 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-slate-700 dark:text-slate-300">Clean Legal Bill of Health</span>
            <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
              Scanned agreements showing standard consumer protections will appear here. Always request to strike class-action waivers and unilateral rate change provisions before signing digital agreements.
            </p>
          </div>
        </div>
      </div>
    );
  };

  const agentTabs = [
    { id: 'loan', label: t('agents.loanAgentName'), icon: Coins, title: t('agents.loanAgentTitle') },
    { id: 'debt', label: t('agents.debtAgentName'), icon: TrendingUp, title: t('agents.debtAgentTitle') },
    { id: 'budget', label: t('agents.budgetAgentName'), icon: Activity, title: t('agents.budgetAgentTitle') },
    { id: 'savings', label: t('agents.savingsAgentName'), icon: PiggyBank, title: t('agents.savingsAgentTitle') },
    { id: 'risk', label: t('agents.riskAgentName'), icon: Scale, title: t('agents.riskAgentTitle') },
  ] as const;

  const currentTab = agentTabs.find(tab => tab.id === activeTab)!;
  const ActiveIcon = currentTab.icon;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
          {t('agents.title')}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-sans leading-relaxed">
          {t('agents.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Navigation Tabs (Left col) */}
        <div className="flex flex-col gap-2.5">
          {agentTabs.map((tab) => {
            const Icon = tab.icon;
            const isTabActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3.5 px-4.5 py-4 rounded-xl text-left transition-all ${
                  isTabActive
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-650 text-white shadow-md'
                    : 'border border-slate-200 bg-white/50 hover:bg-slate-50 text-slate-700 dark:border-slate-900/50 dark:bg-slate-950/20 dark:hover:bg-slate-900 dark:text-slate-400'
                }`}
              >
                <Icon size={18} className={isTabActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'} />
                <span className="text-xs font-bold font-sans">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Tab content Display (Right 3 cols) */}
        <div className="lg:col-span-3">
          <Card className="border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40 min-h-[400px]">
            <CardHeader className="border-b border-slate-100 dark:border-slate-900/50 pb-4 mb-4">
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-xl bg-blue-600/10 text-blue-500">
                  <ActiveIcon size={24} />
                </div>
                <div>
                  <CardTitle className="text-lg">{currentTab.label}</CardTitle>
                  <CardDescription className="text-xs">{currentTab.title}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {activeTab === 'loan' && getLoanAgentReport()}
              {activeTab === 'debt' && getDebtAgentReport()}
              {activeTab === 'budget' && getBudgetAgentReport()}
              {activeTab === 'savings' && getSavingsAgentReport()}
              {activeTab === 'risk' && getRiskAgentReport()}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
