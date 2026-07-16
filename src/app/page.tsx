'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useSession } from 'next-auth/react';
import { 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  FileSearch, 
  TrendingUp, 
  Activity, 
  Users,
  CheckCircle2,
  Bot
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

export default function LandingPage() {
  const { data: session } = useSession();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring" as const, stiffness: 100, damping: 15 }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-blue-500/30 overflow-x-hidden font-sans">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-blue-900/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-indigo-900/10 blur-[120px] pointer-events-none" />

      {/* Header / Navbar */}
      <nav className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b border-slate-900 sticky top-0 bg-slate-950/80 backdrop-blur-md z-45">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-blue-600/15 text-blue-500">
            <ShieldCheck size={26} />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent font-display">
            FinGuard AI
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link href={session ? "/dashboard" : "/login"}>
            <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
              {session ? "Go to Console" : "Sign In"}
            </Button>
          </Link>
          <Link href={session ? "/dashboard" : "/login"}>
            <Button size="sm" className="hidden sm:inline-flex">
              Get Started
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-24 md:pt-24 md:pb-32 flex flex-col items-center text-center relative">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="max-w-4xl flex flex-col items-center gap-6"
        >
          {/* Tagline Badge */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-blue-500/20 bg-blue-500/5 text-blue-400 text-xs font-semibold tracking-wide uppercase"
          >
            <Sparkles size={13} />
            <span>AI-POWERED FINANCIAL INTELLIGENCE PLATFORM</span>
          </motion.div>

          {/* Hero Title */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1] font-display text-white"
          >
            Protect Your Wealth With <br />
            <span className="bg-gradient-to-r from-blue-500 via-indigo-400 to-blue-400 bg-clip-text text-transparent">
              Smart Financial Shield
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={itemVariants}
            className="text-slate-400 text-base sm:text-lg max-w-2xl leading-relaxed mt-2"
          >
            Scan loan agreements in seconds, evaluate your debt-to-income limits, and receive strategic recommendations from custom AI specialist agents.
          </motion.p>

          {/* Call to Actions */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-4 mt-6 w-full sm:w-auto"
          >
            <Link href={session ? "/dashboard" : "/login"} className="w-full sm:w-auto">
              <Button size="lg" className="w-full gap-2">
                Launch Platform <ArrowRight size={16} />
              </Button>
            </Link>
            <Link href={session ? "/analyzer" : "/login"} className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full border-slate-800 text-slate-350 hover:bg-slate-900/50 hover:text-white">
                Scan Loan Agreement
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Trust Badges */}
      <section className="bg-slate-900/30 border-y border-slate-900/60 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
          <div className="text-sm font-semibold text-slate-500 uppercase tracking-widest font-sans">
            POWERED BY HACKATHON INNOVATION ENGINE
          </div>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 opacity-65 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-300">
            <span className="text-sm font-extrabold tracking-wider text-slate-400">DRIZZLE ORM</span>
            <span className="text-sm font-extrabold tracking-wider text-slate-400">NEXT.JS 14</span>
            <span className="text-sm font-extrabold tracking-wider text-slate-400">LIBSQL CLIENT</span>
            <span className="text-sm font-extrabold tracking-wider text-slate-400">TAILWIND CSS</span>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="max-w-7xl mx-auto px-6 py-24 md:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-6">
            <div className="text-xs font-bold text-red-500 uppercase tracking-widest">
              THE FINANCIAL RISK PROBLEM
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-display">
              Predatory clauses are buried where you least expect them.
            </h2>
            <p className="text-slate-400 leading-relaxed font-sans">
              From instant credit apps to retail finance companies, contract agreements contain hidden prepayment traps, excessive late penalties, and waivers that strip away your legal rights. FinGuard AI exposes the risk profile instantly.
            </p>
            <ul className="space-y-3.5">
              {[
                "Forbidden prepayment policies that force total interest payments.",
                "Unilateral clause modification giving lenders arbitrary control.",
                "Forced offshore arbitration to bypass domestic consumer law.",
                "Compounded daily late fees leading to fast compounding debt loops."
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3.5 text-slate-300 text-sm font-sans">
                  <CheckCircle2 size={18} className="text-red-500 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Graphical Mock of Analyzer */}
          <div className="relative p-6 rounded-2xl border border-slate-800 bg-slate-950/60 shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 to-indigo-500/5 rounded-2xl pointer-events-none" />
            <div className="flex items-center justify-between pb-4 border-b border-slate-900 mb-5">
              <span className="text-xs font-semibold text-slate-400 font-sans">FinGuard Analyzer Engine</span>
              <span className="px-2.5 py-0.5 rounded-full bg-red-950/40 text-red-400 border border-red-950 text-[10px] font-bold uppercase tracking-wider">
                Predatory Risk
              </span>
            </div>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-900">
                <span className="text-[10px] font-bold text-slate-500 block mb-1">INTEREST RATE</span>
                <span className="text-xl font-bold text-red-500 font-display">36.0% APY</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-900">
                <span className="text-[10px] font-bold text-slate-500 block mb-1">PREPAYMENT TERMS</span>
                <span className="text-sm font-bold text-slate-200">Forbidden — Remaining interest due in full</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-900">
                <span className="text-[10px] font-bold text-slate-500 block mb-1">FLAGGED LEGAL CLAUSE</span>
                <span className="text-xs font-medium text-amber-500 font-sans block mb-1">Unilateral Modification</span>
                <p className="text-[11px] text-slate-400 font-sans">
                  "Lender reserves the right to modify the schedule and fees without prior notification."
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-6 py-20 border-t border-slate-900">
        <div className="text-center max-w-2xl mx-auto flex flex-col gap-4 mb-16">
          <span className="text-xs font-bold text-blue-500 uppercase tracking-widest">PRODUCT FEATURES</span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-display">
            Autonomous Financial Intelligence
          </h2>
          <p className="text-slate-400 text-sm font-sans">
            Our platform provides complete audit capabilities for loans, cash flow wellness, and debt diagnostics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: FileSearch,
              title: "Loan Parser Engine",
              desc: "Instant document text scanning and regex heuristic parameter extraction."
            },
            {
              icon: TrendingUp,
              title: "Weighted Risk Rating",
              desc: "A composite risk score (0-100) mapped to safe, moderate, or predatory brackets."
            },
            {
              icon: Activity,
              title: "DTI Diagnostics",
              desc: "Compute debt-to-income and maximum monthly EMI limits based on your profile."
            },
            {
              icon: Bot,
              title: "Multi-Agent AI",
              desc: "Customized strategic advisor agents specializing in loan, debt, savings, and budget."
            }
          ].map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <Card key={idx} className="border-slate-900 bg-slate-950 hover:border-slate-800">
                <CardContent className="p-6 flex flex-col gap-4">
                  <div className="p-3 w-fit rounded-xl bg-blue-600/10 text-blue-500">
                    <Icon size={20} />
                  </div>
                  <h3 className="text-base font-bold text-slate-100 font-display">{feat.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">{feat.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-6 py-24 md:py-32 border-t border-slate-900">
        <div className="text-center max-w-2xl mx-auto flex flex-col gap-4 mb-16">
          <span className="text-xs font-bold text-blue-500 uppercase tracking-widest">TESTIMONIALS</span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-display">
            Real Financial Security
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 rounded-2xl border border-slate-900 bg-slate-950/40 relative">
            <span className="text-5xl text-blue-500/20 absolute top-4 left-4 font-serif">“</span>
            <p className="text-slate-300 leading-relaxed relative z-10 font-sans italic text-sm mb-6">
              "FinGuard AI saved me from signing a loan that had a hidden 10% prepayment penalty. Incredibly easy to use! Exposing these hidden clauses is vital before making borrowing choices."
            </p>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-200">- Priya S.</span>
              <span className="text-[10px] text-slate-500 font-sans">Small Business Owner</span>
            </div>
          </div>

          <div className="p-8 rounded-2xl border border-slate-900 bg-slate-950/40 relative">
            <span className="text-5xl text-blue-500/20 absolute top-4 left-4 font-serif">“</span>
            <p className="text-slate-300 leading-relaxed relative z-10 font-sans italic text-sm mb-6">
              "The budget agent advice helped me structure my existing EMIs to pay off my debt 12 months ahead of schedule. The interface is clean, dark mode default is fantastic, and localization works great."
            </p>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-200">- Ramesh K.</span>
              <span className="text-[10px] text-slate-500 font-sans">Software Engineer</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-12 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-blue-500" />
            <span className="font-bold text-slate-300">FinGuard AI</span>
          </div>
          <p className="font-sans">© 2026 FinGuard AI. Designed for Hackathon Excellence.</p>
        </div>
      </footer>
    </div>
  );
}
