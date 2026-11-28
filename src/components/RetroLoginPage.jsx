'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import ParichayaLogo from '@/components/ParichayaLogo';

export default function RetroLoginPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();
  const router = useRouter();

  async function handleSubmit(event) {
    event.preventDefault(); setLoading(true); setError('');
    try {
      if (isSignUp) await signup(name.trim(), email.trim().toLowerCase(), password);
      else await login(email.trim().toLowerCase(), password);
      router.push('/dashboard');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return <main className="retro-page overflow-hidden">
    <nav className="relative z-10 max-w-7xl mx-auto px-5 py-5 flex items-center justify-between">
      <ParichayaLogo size="normal" showText />
      <div className="hidden md:flex items-center gap-6 text-sm font-bold" style={{ color: 'var(--retro-ink)' }}>
        <span>Private by design</span><span>Career intelligence</span>
        <button type="button" onClick={() => setIsSignUp(true)} className="retro-button">Start free</button>
      </div>
    </nav>
    <section className="relative z-10 max-w-7xl mx-auto px-5 py-10 lg:py-20 grid lg:grid-cols-[1.08fr_.92fr] gap-12 items-center">
      <div>
        <p className="retro-kicker mb-5">Your local career companion · 01</p>
        <h1 className="retro-title text-5xl sm:text-6xl lg:text-7xl max-w-3xl">Turn preparation into <span style={{ color: 'var(--retro-orange)' }}>career momentum.</span></h1>
        <p className="mt-7 max-w-xl text-lg leading-relaxed font-medium" style={{ color: '#395d50' }}>Audit your resume, rehearse interviews, and build a career plan—with your information staying on your own device.</p>
        <div className="mt-8 flex flex-wrap gap-3 text-sm font-bold" style={{ color: 'var(--retro-ink)' }}><span className="px-4 py-2 rounded-full border-2 border-[#173b32] bg-[#d9f2df]">✦ On-device AI</span><span className="px-4 py-2 rounded-full border-2 border-[#173b32] bg-[#fff1cc]">✦ Resume to roadmap</span></div>
        <div className="mt-10 grid sm:grid-cols-3 gap-3 max-w-2xl">{[['01','Audit','Find your strongest evidence'],['02','Practice','Rehearse the real conversation'],['03','Progress','Build a focused plan']].map(([number,label,detail]) => <div key={label} className="retro-panel p-4"><span className="retro-kicker">{number}</span><p className="font-black mt-3">{label}</p><p className="text-xs mt-1 text-[#496b5e]">{detail}</p></div>)}</div>
      </div>
      <section className="retro-panel p-6 sm:p-8 bg-[#fffdf4]" aria-labelledby="access-title">
        <div className="flex justify-between items-start gap-4 mb-7"><div><p className="retro-kicker">Welcome in</p><h2 id="access-title" className="retro-title text-3xl mt-2">{isSignUp ? 'Create your local profile' : 'Pick up where you left off'}</h2></div><span className="w-12 h-12 rounded-full grid place-items-center text-xl border-2 border-[#173b32] bg-[#d9f2df]">↗</span></div>
        <div className="grid grid-cols-2 gap-2 mb-6 rounded-xl bg-[#f0ead8] p-1.5"><button type="button" onClick={() => { setIsSignUp(false); setError(''); }} className={`py-2.5 rounded-lg text-sm font-bold ${!isSignUp ? 'bg-[#173b32] text-white' : 'text-[#496b5e]'}`}>Sign in</button><button type="button" onClick={() => { setIsSignUp(true); setError(''); }} className={`py-2.5 rounded-lg text-sm font-bold ${isSignUp ? 'bg-[#173b32] text-white' : 'text-[#496b5e]'}`}>Create profile</button></div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && <label className="block text-sm font-bold">Your name<input className="retro-input mt-1.5" value={name} onChange={e => setName(e.target.value)} required autoComplete="name" /></label>}
          <label className="block text-sm font-bold">Email address<input className="retro-input mt-1.5" type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" /></label>
          <label className="block text-sm font-bold">Password<input className="retro-input mt-1.5" type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete={isSignUp ? 'new-password' : 'current-password'} /></label>
          {error && <p className="p-3 rounded-xl border-2 border-[#c94c18] bg-[#fff0df] text-sm font-bold text-[#a13a12]" role="alert">{error}</p>}
          <button disabled={loading} className="retro-button w-full py-4" type="submit">{loading ? 'Opening your workspace…' : isSignUp ? 'Create local profile →' : 'Enter workspace →'}</button>
        </form><p className="text-xs text-center mt-5 text-[#496b5e]">Your profile is stored locally in this browser.</p>
      </section>
    </section>
  </main>;
}
