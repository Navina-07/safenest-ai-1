'use client';

import React, { useState, useEffect } from 'react';
import { useAppState } from '@/context/AppStateContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { 
  TrendingUp, 
  Wallet, 
  HelpCircle, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle,
  PiggyBank,
  ChevronRight
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip,
  Legend
} from 'recharts';
import Link from 'next/link';

export default function DashboardPage() {
  const { profile, activeAnalysis, t } = useAppState();
  const [mounted, setMounted] = useState(false);

  // Wellness score state and animation
  const [wellnessScore, setWellnessScore] = useState(70);
  const [animatedScore, setAnimatedScore] = useState(0);

  // Compute metrics
  const monthlyIncome = profile.monthlyIncome || 1; // avoid division by 0
  const expenses = profile.expenses;
  const existingEmis = profile.existingEmis;
  const savings = profile.savings;

  const totalDti = Math.round(((existingEmis + (activeAnalysis ? activeAnalysis.extractedData.emi : 0)) / monthlyIncome) * 100);
  const maxEmiAffordability = Math.max(0, Math.round((monthlyIncome * 0.40) - existingEmis));
  const savingsMonths = Math.round((savings / (expenses || 1)) * 10) / 10;

  // Calculate wellness score
  useEffect(() => {
    let score = 100;
    // DTI impact
    const currentDti = ((existingEmis + (activeAnalysis ? activeAnalysis.extractedData.emi : 0)) / monthlyIncome) * 100;
    score -= currentDti * 0.7;

    // Savings impact
    const savingsRatio = savings / (expenses || 1);
    if (savingsRatio < 1) {
      score -= 20;
    } else if (savingsRatio < 3) {
      score -= 10;
    } else {
      score += 10; // reward savings
    }

    // Dependents penalty
    score -= profile.dependents * 2;

    // Active loan risk penalty
    if (activeAnalysis) {
      score -= activeAnalysis.score * 0.25;
    }

    const finalScore = Math.max(15, Math.min(100, Math.round(score)));
    setWellnessScore(finalScore);
  }, [profile, activeAnalysis, monthlyIncome, expenses, existingEmis, savings]);

  // Handle count-up animation
  useEffect(() => {
    setMounted(true);
    setAnimatedScore(0);
    const duration = 1200; // ms
    const steps = 60;
    const stepTime = duration / steps;
    let stepCount = 0;

    const timer = setInterval(() => {
      stepCount++;
      setAnimatedScore(Math.round((wellnessScore / steps) * stepCount));
      if (stepCount >= steps) {
        setAnimatedScore(wellnessScore);
        clearInterval(timer);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [wellnessScore]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Pie chart data
  const pieData = [
    { name: 'General Expenses', value: expenses, color: '#6366f1' }, // indigo-500
    { name: 'Existing EMIs', value: existingEmis, color: '#f59e0b' }, // amber-500
    { name: 'Savings Allocation', value: Math.max(0, monthlyIncome - expenses - existingEmis), color: '#10b981' } // emerald-500
  ];

  // 6-month simulated health trends
  const trendData = [
    { month: 'Jan', score: Math.round(wellnessScore * 0.9) },
    { month: 'Feb', score: Math.round(wellnessScore * 0.95) },
    { month: 'Mar', score: Math.round(wellnessScore * 0.93) },
    { month: 'Apr', score: Math.round(wellnessScore * 0.97) },
    { month: 'May', score: Math.round(wellnessScore * 0.98) },
    { month: 'Jun', score: wellnessScore }
  ];

  const getDtiStatus = () => {
    if (totalDti < 36) return { color: 'text-emerald-500', bg: 'bg-emerald-500/10', label: 'Healthy DTI', icon: CheckCircle };
    if (totalDti <= 50) return { color: 'text-amber-500', bg: 'bg-amber-500/10', label: 'Elevated DTI', icon: AlertTriangle };
    return { color: 'text-red-500', bg: 'bg-red-500/10', label: 'Dangerous DTI', icon: AlertTriangle };
  };

  const dtiStatus = getDtiStatus();
  const DtiIcon = dtiStatus.icon;

  return (
    <div className="space-y-6">
      {/* Overview Metric Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Wellness Score Card */}
        <Card className="flex flex-col justify-between border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl pointer-events-none" />
          <CardHeader>
            <CardTitle className="text-base font-bold text-slate-700 dark:text-slate-350 flex items-center gap-2">
              <Sparkles size={16} className="text-blue-500" />
              {t('dashboard.wellnessScore')}
            </CardTitle>
            <CardDescription>{t('dashboard.wellnessSubtitle')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-6">
            <div className="relative flex items-center justify-center w-36 h-36">
              {/* Circular track */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r="62"
                  strokeWidth="8"
                  stroke="currentColor"
                  fill="transparent"
                  className="text-slate-100 dark:text-slate-900"
                />
                <circle
                  cx="72"
                  cy="72"
                  r="62"
                  strokeWidth="8"
                  strokeDasharray={2 * Math.PI * 62}
                  strokeDashoffset={2 * Math.PI * 62 * (1 - animatedScore / 100)}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                  className={wellnessScore > 65 ? "text-emerald-500" : wellnessScore > 40 ? "text-amber-500" : "text-red-500"}
                />
              </svg>
              {/* Inner score label */}
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
                  {animatedScore}
                </span>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  / 100 Max
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Debt-to-Income Ratio Card */}
        <Card className="flex flex-col justify-between border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40">
          <CardHeader>
            <CardTitle className="text-base font-bold text-slate-700 dark:text-slate-350 flex items-center gap-2">
              <TrendingUp size={16} className="text-blue-500" />
              {t('dashboard.dti')}
            </CardTitle>
            <CardDescription>{t('dashboard.dtiDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col justify-end gap-5">
            <div className="flex items-baseline justify-between">
              <span className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
                {totalDti}%
              </span>
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${dtiStatus.bg} ${dtiStatus.color}`}>
                <DtiIcon size={12} /> {dtiStatus.label}
              </span>
            </div>

            {/* DTI Progress Slider Bar */}
            <div className="space-y-1.5">
              <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-2 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${
                    totalDti < 36 ? "bg-emerald-500" : totalDti <= 50 ? "bg-amber-500" : "bg-red-500"
                  }`}
                  style={{ width: `${Math.min(100, totalDti)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 font-semibold font-sans">
                <span>0%</span>
                <span>36% (Limit)</span>
                <span>100%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Affordability Metrics Card */}
        <Card className="flex flex-col justify-between border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40">
          <CardHeader>
            <CardTitle className="text-base font-bold text-slate-700 dark:text-slate-350 flex items-center gap-2">
              <Wallet size={16} className="text-blue-500" />
              {t('dashboard.affordability')}
            </CardTitle>
            <CardDescription>{t('dashboard.affordabilityDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col justify-end gap-4.5">
            <div className="flex flex-col">
              <span className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
                ₹{maxEmiAffordability.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-sans">
                Per month remaining capacity
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200/50 dark:border-slate-900/50 bg-slate-50/50 dark:bg-slate-900/20 flex items-center gap-3">
              <PiggyBank size={18} className="text-indigo-500" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {savingsMonths} months runway
                </span>
                <span className="text-[10px] text-slate-400">
                  Emergency savings cover ratio
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense breakdown chart */}
        <Card className="border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40">
          <CardHeader>
            <CardTitle className="text-base">{t('dashboard.expenseBreakdown')}</CardTitle>
          </CardHeader>
          <CardContent className="h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any) => `₹${value.toLocaleString()}`}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontFamily: 'sans-serif' }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Health Trend line chart */}
        <Card className="border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40">
          <CardHeader>
            <CardTitle className="text-base">{t('dashboard.healthTrend')}</CardTitle>
          </CardHeader>
          <CardContent className="h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#3b82f6" 
                  strokeWidth={3} 
                  dot={{ r: 4 }} 
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Quick Action Insights */}
      <Card className="border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40">
        <CardHeader>
          <CardTitle className="text-base">{t('dashboard.insightsTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3.5">
            {/* DTI Warning */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-900/50 bg-white dark:bg-slate-950/20 flex items-start gap-4">
              <div className={`p-2 rounded-xl shrink-0 ${totalDti < 36 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                {totalDti < 36 ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
              </div>
              <div className="flex-1 space-y-1">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {totalDti < 36 ? 'Safe Debt Load' : 'DTI Action Threshold'}
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                  {totalDti < 36 ? t('dashboard.goodDti') : totalDti <= 50 ? t('dashboard.warnDti') : t('dashboard.dangerDti')}
                </p>
              </div>
            </div>

            {/* Savings runway alert */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-900/50 bg-white dark:bg-slate-950/20 flex items-start gap-4">
              <div className={`p-2 rounded-xl shrink-0 ${savingsMonths >= 3 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                {savingsMonths >= 3 ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
              </div>
              <div className="flex-1 space-y-1">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {savingsMonths >= 3 ? 'Strong Emergency Cushion' : 'Low Emergency Savings Alert'}
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                  {savingsMonths >= 3 ? t('dashboard.savingsHealthy') : t('dashboard.savingsLow')}
                </p>
              </div>
            </div>

            {/* Active Analysis Alert */}
            {activeAnalysis && (
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-900/50 bg-white dark:bg-slate-950/20 flex items-start gap-4">
                <div className={`p-2 rounded-xl shrink-0 ${activeAnalysis.category === 'SAFE' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                  {activeAnalysis.category === 'SAFE' ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
                </div>
                <div className="flex-1 space-y-1">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Active Loan Audit: {activeAnalysis.extractedData.principal.toLocaleString()} at {activeAnalysis.extractedData.interestRate}%
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                    Extracted risk score is {activeAnalysis.score}/100. This has been factored into your wellness score model.
                  </p>
                  <Link href="/analyzer" className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-500 dark:text-blue-400 hover:underline mt-1 font-sans">
                    View Audit Details <ChevronRight size={12} />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
