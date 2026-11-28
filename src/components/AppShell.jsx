'use client';
import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import { useAuth } from '@/contexts/AuthContext';

export default function AppShell({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    // Close the mobile drawer when the viewport grows back to desktop.
    const check = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const sidebarWidth = collapsed ? 80 : 260;

  return (
    <div className="retro-app flex min-h-screen">
      {/* Retro paper atmosphere */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <div
          style={{
            position: 'absolute',
            top: '-12%',
            right: '-6%',
            width: '620px',
            height: '520px',
            background: 'radial-gradient(circle, rgba(243,107,42,0.18) 0%, transparent 68%)',
            filter: 'blur(20px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-14%',
            left: '18%',
            width: '560px',
            height: '460px',
            background: 'radial-gradient(circle, rgba(46,138,103,0.20) 0%, transparent 70%)',
            filter: 'blur(20px)',
          }}
        />
      </div>

      {/* Sidebar */}
      <div className="hidden md:block shrink-0 relative z-20" style={{ width: sidebarWidth, transition: 'width 0.3s ease' }}>
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      </div>

      {/* Mobile overlay sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          onClick={() => setMobileOpen(false)}
          style={{ background: 'rgba(23,59,50,0.55)', backdropFilter: 'blur(4px)' }}
        >
          <div onClick={e => e.stopPropagation()} style={{ width: 248 }}>
            <Sidebar collapsed={false} onToggle={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Mobile top bar */}
        <div
          className="md:hidden flex items-center justify-between h-14 px-4 shrink-0"
          style={{ background: 'rgba(255,250,236,0.96)', borderBottom: '3px solid var(--retro-ink)' }}
        >
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-xl border-2"
            style={{ background: 'var(--retro-paper)', color: 'var(--retro-ink)', borderColor: 'var(--retro-ink)' }}
            aria-label="Open menu"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10zm0 5.25a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 15.25z" clipRule="evenodd"/>
            </svg>
          </button>

          <span
            className="font-black text-sm tracking-widest"
            style={{ fontFamily: 'Outfit, sans-serif', color: 'var(--retro-ink)', letterSpacing: '0.12em' }}
          >
            PARICHAYA
          </span>

          {user ? (
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black border-2"
              style={{ background: 'var(--retro-orange)', color: '#fffdf4', borderColor: 'var(--retro-ink)' }}
            >
              {user.name?.[0]?.toUpperCase() || '?'}
            </div>
          ) : (
            <a
              href="/sign-in"
              className="px-3 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider border-2"
              style={{ background: 'var(--retro-orange)', color: '#fffdf4', borderColor: 'var(--retro-ink)' }}
            >
              Sign in
            </a>
          )}
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
