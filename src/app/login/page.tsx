'use client';

import React, { useState, useEffect } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Mail, Lock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';

export default function LoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all credentials fields');
      return;
    }

    setLoading(true);
    setError('');

    const res = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      setError('Invalid email or password');
      setLoading(false);
    } else {
      router.push('/dashboard');
    }
  };

  const handleTryDemo = async () => {
    setLoading(true);
    setError('');

    const res = await signIn('credentials', {
      email: 'demo@finguard.ai',
      password: 'hackathon2026',
      redirect: false,
    });

    if (res?.error) {
      setError('Failed to log in with demo account');
      setLoading(false);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative font-sans">
      {/* Decorative blurs */}
      <div className="absolute top-[20%] left-[20%] w-[35vw] h-[35vw] rounded-full bg-blue-900/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[20%] w-[35vw] h-[35vw] rounded-full bg-indigo-900/10 blur-[100px] pointer-events-none" />

      {/* Main card */}
      <div className="w-full max-w-md z-10">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="p-2 rounded-xl bg-blue-600/15 text-blue-500">
            <ShieldCheck size={28} />
          </div>
          <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent font-display">
            FinGuard AI
          </span>
        </div>

        <Card className="border-slate-900 bg-slate-950/60 backdrop-blur-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Sign in to FinGuard AI</CardTitle>
            <CardDescription className="text-[11px]">
              Access your intelligent financial platform and loan auditor.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl border border-red-500/20 bg-red-500/5 text-red-500 text-xs font-semibold">
                  {error}
                </div>
              )}

              <div className="relative">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div className="relative">
                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>

              <Button
                type="submit"
                className="w-full mt-2"
                loading={loading}
              >
                Sign In
              </Button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-900" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-slate-950 px-3 text-slate-500 font-sans font-semibold">
                  OR TRY DEMO
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={handleTryDemo}
              className="w-full border-blue-500/25 bg-blue-500/5 text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 font-semibold gap-2"
              disabled={loading}
            >
              <Sparkles size={14} /> Quick Demo Access
            </Button>
            <p className="text-[10px] text-slate-500 text-center mt-4 font-sans">
              Prefills login with <strong className="text-slate-400">demo@finguard.ai</strong> / <strong className="text-slate-400">hackathon2026</strong>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
