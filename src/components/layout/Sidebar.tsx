'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppState } from '@/context/AppStateContext';
import { 
  LayoutDashboard, 
  FileSearch, 
  Bot, 
  UserCircle2, 
  Menu, 
  X, 
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/utils/cn';

export function Sidebar() {
  const pathname = usePathname();
  const { t } = useAppState();
  const [isOpen, setIsOpen] = useState(false);

  // Hide sidebar on landing page and login page
  if (pathname === '/' || pathname === '/login') {
    return null;
  }

  const navItems = [
    {
      name: t('common.dashboard'),
      href: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: t('common.analyzer'),
      href: '/analyzer',
      icon: FileSearch,
    },
    {
      name: t('common.agents'),
      href: '/agents',
      icon: Bot,
    },
    {
      name: t('common.profile'),
      href: '/profile',
      icon: UserCircle2,
    },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-250 shadow-md hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-40 w-64 border-r border-slate-200 dark:border-slate-900 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static flex flex-col justify-between",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col flex-1 py-6 px-4">
          {/* Logo Section */}
          <div className="flex items-center gap-3 px-3 mb-8 h-10">
            <div className="p-2 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
              <ShieldCheck size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white font-display bg-gradient-to-r from-blue-500 to-indigo-400 bg-clip-text text-transparent">
              FinGuard AI
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-3.5 px-4.5 py-3.5 rounded-xl text-sm font-medium transition-all group font-sans",
                    isActive
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/10 dark:shadow-none"
                      : "text-slate-650 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-900/40 dark:hover:text-slate-200"
                  )}
                >
                  <Icon
                    size={18}
                    className={cn(
                      "transition-transform group-hover:scale-110",
                      isActive ? "text-white" : "text-slate-400 dark:text-slate-500 group-hover:text-slate-900 dark:group-hover:text-slate-300"
                    )}
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-900/50">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 font-sans tracking-wide uppercase">
              {t('common.demoMode')}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
