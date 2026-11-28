'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ParichayaLogo from '@/components/ParichayaLogo';

const BENEFITS = [
  ['01', 'Resume audit', 'Five ATS signals scored against the job you actually want.'],
  ['02', 'Mock interview', 'A local hiring manager that listens and reports back.'],
  ['03', 'Field guide', 'Fifteen career tracks, levelled and tickable.'],
  ['04', 'Your device', 'Profile and progress stay in this browser.'],
];

export default function AuthPage({ mode = 'sign-in' }) {
  const isSignUp = mode === 'sign-up';
  const router = useRouter();
  const { user, loading: authLoading, login, signup } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) router.replace('/');
  }, [authLoading, user, router]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      if (isSignUp) await signup(name.trim(), email.trim().toLowerCase(), password);
      else await login(email.trim().toLowerCase(), password);
      router.push('/');
    } catch (err) {
      setError(err?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="retro-page">
      <header className="retro-nav">
        <div className="max-w-6xl mx-auto px-5 h-[76px] flex items-center justify-between gap-4">
          <Link href="/">
            <ParichayaLogo size="normal" showText />
          </Link>
          <Link href="/" className="retro-button retro-button--ghost !px-4 !py-2.5 !text-[12px]">
            ← Back to home
          </Link>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-5 py-12 lg:py-20 grid lg:grid-cols-[1.05fr_.95fr] gap-8 lg:gap-12 items-start">
        {/* Form card */}
        <div className="retro-panel p-6 sm:p-9 bg-[var(--retro-paper)]">
          <p className="retro-kicker">{isSignUp ? 'New profile · step 01' : 'Welcome back'}</p>
          <h1 className="retro-title text-[34px] sm:text-[42px] mt-3">
            {isSignUp ? 'Create your local profile.' : 'Pick up where you left off.'}
          </h1>
          <p className="text-sm font-semibold mt-3 max-w-md" style={{ color: '#3d6154' }}>
            {isSignUp
              ? 'One profile, stored in this browser. Your resume audits, interviews and roadmap progress all attach to it.'
              : 'Sign in to your local profile. Nothing about your resume or practice history leaves this device.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {isSignUp && (
              <label className="block">
                <span className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: '#3d6154' }}>
                  Your name
                </span>
                <input
                  className="retro-input mt-1.5"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  required
                />
              </label>
            )}

            <label className="block">
              <span className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: '#3d6154' }}>
                Email address
              </span>
              <input
                className="retro-input mt-1.5"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: '#3d6154' }}>
                Password
              </span>
              <div className="relative mt-1.5">
                <input
                  className="retro-input pr-20"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignUp ? 'Choose a password' : 'Your password'}
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md border-2 border-[var(--retro-ink)]"
                  style={{ background: 'var(--retro-sand)', color: 'var(--retro-ink)' }}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-xl border-[3px] border-[var(--retro-ink)] px-4 py-3 text-xs font-bold"
                style={{ background: '#ffe1d6', color: '#a13a12' }}
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="retro-button w-full !py-4 mt-1"
            >
              {submitting
                ? 'Opening your workspace…'
                : isSignUp
                  ? 'Create profile →'
                  : 'Enter workspace →'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <span className="flex-1 h-[2px]" style={{ background: 'rgba(23,59,50,.25)' }} />
            <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: '#6d8779' }}>
              {isSignUp ? 'Already set up?' : 'First time here?'}
            </span>
            <span className="flex-1 h-[2px]" style={{ background: 'rgba(23,59,50,.25)' }} />
          </div>

          <p className="text-sm font-semibold text-center" style={{ color: '#3d6154' }}>
            {isSignUp ? (
              <>
                Sign in instead —{' '}
                <Link href="/sign-in" className="retro-link">go to sign in</Link>
              </>
            ) : (
              <>
                Create a profile —{' '}
                <Link href="/sign-up" className="retro-link">start here</Link>
              </>
            )}
          </p>

          <p className="text-[11px] font-bold text-center mt-5" style={{ color: '#6d8779' }}>
            Local profile only · no email is ever sent
          </p>
        </div>

        {/* Ink panel */}
        <aside className="retro-panel p-7 sm:p-8" style={{ background: 'var(--retro-ink)' }}>
          <p className="retro-kicker" style={{ color: 'var(--retro-mint)' }}>
            {isSignUp ? 'What you get' : 'Waiting inside'}
          </p>
          <h2 className="text-2xl font-black mt-3 leading-tight" style={{ color: '#fffdf4' }}>
            A workspace built around evidence, not vibes.
          </h2>

          <div className="mt-7 space-y-3">
            {BENEFITS.map(([n, title, body]) => (
              <div
                key={n}
                className="rounded-2xl px-4 py-3.5 border-2"
                style={{ borderColor: 'rgba(217,242,223,.45)', background: 'rgba(255,253,244,.06)' }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black" style={{ color: 'var(--retro-orange)' }}>{n}</span>
                  <span className="text-sm font-black" style={{ color: '#fffdf4' }}>{title}</span>
                </div>
                <p className="text-xs font-medium mt-1.5 leading-relaxed" style={{ color: 'var(--retro-mint)' }}>
                  {body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-7 pt-5 border-t-[2px]" style={{ borderColor: 'rgba(217,242,223,.35)' }}>
            <p className="text-[11px] font-black uppercase tracking-[.18em]" style={{ color: 'var(--retro-mint)' }}>
              Runs with Ollama · qwen2.5:3b
            </p>
            <Link
              href="/"
              className="inline-block mt-3 text-[11px] font-black uppercase tracking-widest underline underline-offset-4"
              style={{ color: 'var(--retro-orange)' }}
            >
              Read the privacy model ↗
            </Link>
          </div>
        </aside>
      </section>
    </main>
  );
}
