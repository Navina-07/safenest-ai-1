'use client';

import React from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useAppState } from '@/context/AppStateContext';
import { useTheme } from '@/context/ThemeContext';
import { Sun, Moon, LogOut, Globe } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/utils/cn';

export function Header() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const { activeLanguage, setLanguage, t } = useAppState();

  // Hide header on landing page and login page
  if (pathname === '/' || pathname === '/login') {
    return null;
  }

  const languages = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिंदी' },
    { code: 'ta', label: 'தமிழ்' },
  ] as const;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between w-full h-16 px-6 border-b border-slate-200 dark:border-slate-900 bg-white/60 dark:bg-slate-950/60 backdrop-blur-xl">
      {/* Mobile Spacer (for Sidebar Toggle Button) */}
      <div className="w-12 lg:hidden" />

      {/* Page Title */}
      <div className="hidden sm:block">
        <h1 className="text-sm font-semibold text-slate-500 dark:text-slate-400 font-sans tracking-wide uppercase">
          {pathname === '/dashboard' && t('common.dashboard')}
          {pathname === '/analyzer' && t('common.analyzer')}
          {pathname === '/agents' && t('common.agents')}
          {pathname === '/profile' && t('common.profile')}
        </h1>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4.5 ml-auto">
        {/* Language Selector */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
          <Globe size={15} className="text-slate-400 dark:text-slate-500" />
          <select
            value={activeLanguage}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="text-xs font-semibold bg-transparent text-slate-700 dark:text-slate-350 focus:outline-none cursor-pointer font-sans"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code} className="bg-white dark:bg-slate-950">
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* User Card & Logout */}
        {session && (
          <div className="flex items-center gap-3 border-l border-slate-200 dark:border-slate-900 pl-4.5">
            <div className="hidden md:flex flex-col text-right">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 font-sans">
                {session.user?.name || 'FinGuard User'}
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-sans">
                {session.user?.email || 'demo@finguard.ai'}
              </span>
            </div>

            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="p-2.5 rounded-xl border border-red-200/50 dark:border-red-950/30 bg-red-50/50 dark:bg-red-950/20 text-red-650 dark:text-red-400 hover:bg-red-100/50 dark:hover:bg-red-950/40 transition-colors"
              title={t('common.logout')}
            >
              <LogOut size={16} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
