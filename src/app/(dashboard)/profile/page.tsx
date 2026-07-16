'use client';

import React, { useState, useEffect } from 'react';
import { useAppState } from '@/context/AppStateContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CheckCircle2, UserCircle2, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const router = useRouter();
  const { profile, updateProfile, activeLanguage, setLanguage, t } = useAppState();

  const [monthlyIncome, setMonthlyIncome] = useState(profile.monthlyIncome.toString());
  const [expenses, setExpenses] = useState(profile.expenses.toString());
  const [existingEmis, setExistingEmis] = useState(profile.existingEmis.toString());
  const [savings, setSavings] = useState(profile.savings.toString());
  const [dependents, setDependents] = useState(profile.dependents.toString());
  const [saved, setSaved] = useState(false);

  // Sync inputs with profile updates
  useEffect(() => {
    setMonthlyIncome(profile.monthlyIncome.toString());
    setExpenses(profile.expenses.toString());
    setExistingEmis(profile.existingEmis.toString());
    setSavings(profile.savings.toString());
    setDependents(profile.dependents.toString());
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      monthlyIncome: parseFloat(monthlyIncome) || 0,
      expenses: parseFloat(expenses) || 0,
      existingEmis: parseFloat(existingEmis) || 0,
      savings: parseFloat(savings) || 0,
      dependents: parseInt(dependents) || 0,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto py-4">
      {/* Title Header */}
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display flex items-center gap-2.5">
          <UserCircle2 size={24} className="text-blue-500" />
          {t('profile.title')}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-sans leading-relaxed">
          {t('profile.subtitle')}
        </p>
      </div>

      {/* Profile Form Card */}
      <Card className="border-slate-200 dark:border-slate-900/50 bg-white/50 dark:bg-slate-950/40">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {saved && (
              <div className="flex items-center gap-2 p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 text-xs font-semibold font-sans animate-fade-in">
                <CheckCircle2 size={16} />
                <span>{t('profile.saveSuccess')}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t('profile.monthlyIncome')}
                type="number"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
                placeholder={t('profile.monthlyIncomePlaceholder')}
              />
              <Input
                label={t('profile.expenses')}
                type="number"
                value={expenses}
                onChange={(e) => setExpenses(e.target.value)}
                placeholder={t('profile.expensesPlaceholder')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t('profile.existingEmis')}
                type="number"
                value={existingEmis}
                onChange={(e) => setExistingEmis(e.target.value)}
                placeholder={t('profile.existingEmisPlaceholder')}
              />
              <Input
                label={t('profile.savings')}
                type="number"
                value={savings}
                onChange={(e) => setSavings(e.target.value)}
                placeholder={t('profile.savingsPlaceholder')}
              />
            </div>

            <div>
              <Input
                label={t('profile.dependents')}
                type="number"
                value={dependents}
                onChange={(e) => setDependents(e.target.value)}
                placeholder={t('profile.dependentsPlaceholder')}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button type="submit" className="flex-1 sm:flex-initial">
                {t('profile.saveBtn')}
              </Button>
              <Button
                variant="outline"
                type="button"
                onClick={() => router.push('/dashboard')}
                className="flex-1 sm:flex-initial gap-2 border-slate-200 dark:border-slate-800 text-slate-650 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-900"
              >
                Go to Dashboard <ArrowRight size={14} />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
