'use client';

import Link from 'next/link';
import ParichayaLogo from '@/components/ParichayaLogo';

const USPS = [
  'Free to try · no card',
  '15 career tracks',
  '5 ATS signals',
  'Runs offline',
];

const BUILT_WITH = ['Next.js', 'React 19', 'Ollama', 'qwen2.5:3b', 'llama3.2', 'IndexedDB', 'Web Speech API'];

const STEPS = [
  {
    number: '1',
    title: 'Bring your resume',
    body: 'Upload a PDF or paste the text, then choose the role and seniority you are aiming for. No resume yet? Answer a guided interview and PARICHAYA drafts one.',
  },
  {
    number: '2',
    title: 'Choose your review',
    body: 'Run the ATS audit for keyword and impact scoring, or go straight to a conversational mock interview if you want feedback on how you actually sound.',
  },
  {
    number: '3',
    title: 'Edit, rehearse, repeat',
    body: 'Apply the rewrite suggestions, re-run the audit, then take the gaps into your roadmap. Every pass updates your readiness score.',
  },
];

const REASONS = [
  {
    icon: '🎯',
    title: 'Honest scoring',
    body: 'Five signals — keyword coverage, measurable impact, X-Y-Z structure, action verbs and overall match — instead of one vague number.',
  },
  {
    icon: '⚡',
    title: 'Instant local feedback',
    body: 'The audit runs against the model on your own machine, so results arrive in under a minute with no queue and no upload.',
  },
  {
    icon: '✍️',
    title: 'Rewrites, not lectures',
    body: 'Every weak line comes back with a concrete replacement you can paste into your resume and defend in an interview.',
  },
  {
    icon: '🎙️',
    title: 'Speech practice',
    body: 'Role-specific questions, live transcription, filler-word counts and a written evaluation of evidence and delivery.',
  },
  {
    icon: '🗺️',
    title: 'A plan that follows',
    body: 'Gaps become levelled roadmap tasks with resources attached, so the audit turns into work you can actually finish.',
  },
  {
    icon: '🔒',
    title: 'Nothing leaves the device',
    body: 'No cloud account, no resume storage, no third-party AI keys. Profiles and progress live in this browser.',
  },
];

const ROUTES = [
  'Full-stack engineering',
  'AI / ML engineering',
  'Frontend & UI',
  'Backend systems',
  'Cloud & DevOps',
  'Cybersecurity',
  'Data engineering',
  'Mobile apps',
  'QA & automation',
  'Embedded systems',
  'Technical product',
  'Product design',
  'Solutions architecture',
  'Technical program',
  'Site reliability',
];

const USE_CASES = [
  { icon: '🎓', title: 'Students & final year', body: 'Turn coursework and projects into resume evidence before the first application cycle starts.' },
  { icon: '🔁', title: 'Career switchers', body: 'Map what already transfers, then build the missing proof one roadmap level at a time.' },
  { icon: '💼', title: 'Active job hunters', body: 'Audit each resume against a specific posting so the same document stops getting filtered.' },
  { icon: '🌱', title: 'Internship seekers', body: 'Practice the conversation and get feedback before the first real interview, not after it.' },
  { icon: '🚀', title: 'Bootcamp graduates', body: 'Translate project work into impact statements and rehearse the questions that follow.' },
  { icon: '🧭', title: 'Returning to work', body: 'Rebuild confidence with low-pressure rehearsal and a plan that fits around your week.' },
];

const EXPLAINERS = [
  {
    title: 'Why audit a resume at all?',
    body: 'Most rejections happen before a person reads anything. Hiring software scores a document against a job description, so missing keywords, unmeasured claims and inconsistent structure remove candidates who could do the work. Auditing first turns a guess into a checklist.',
  },
  {
    title: 'What does an ATS actually check?',
    body: 'Parsing, keyword alignment, role terminology, measurable outcomes and clean structure. PARICHAYA scores those signals separately so you can see whether the problem is wording, evidence or formatting — and fix the right one.',
  },
  {
    title: 'A free checker for any role',
    body: 'Paste any job description, pick one of fifteen career tracks, and run the audit as many times as you like. There is no credit meter, no trial window and no per-scan charge, because the model runs on your hardware.',
  },
];

const FAQS = [
  {
    q: 'Is it really free to use?',
    a: 'Yes. The app and the audit are free and uncapped. It uses the AI model already installed on your machine, so there is no per-scan billing and no credit card.',
  },
  {
    q: 'Does my resume get uploaded anywhere?',
    a: 'No. PDF text extraction happens in your browser and the text is sent only to your local Ollama instance at 127.0.0.1:11434. Nothing is stored on a server.',
  },
  {
    q: 'What do I need installed?',
    a: 'Node.js to run the app, and Ollama with the qwen2.5:3b and llama3.2 models pulled. If Ollama is not running, the audit screen tells you instead of failing silently.',
  },
  {
    q: 'Can I practise without a resume?',
    a: 'Yes. Choose the "I do not have a resume" path: PARICHAYA asks about your experience and skills, builds a working resume, and you can interview against it.',
  },
  {
    q: 'Where is my progress stored?',
    a: 'Profiles, missions, interview history and roadmap ticks live in IndexedDB in this browser. Clearing site data clears them; nothing is synced to the cloud.',
  },
];

const STARTING_POINTS = [
  { label: 'Resume audit for a job posting', href: '/sign-up' },
  { label: 'Mock interview for your target role', href: '/sign-up' },
  { label: 'Career field guide for 15 tracks', href: '/sign-up' },
  { label: 'Resume built from an interview', href: '/sign-up' },
];

const RELATED_TOOLS = [
  { label: 'ATS auditor', href: '/ats' },
  { label: 'Mock interview room', href: '/interview' },
  { label: 'Career field guide', href: '/roadmap' },
  { label: 'Skill arena', href: '/arena' },
  { label: 'Career counsellor', href: '/counselor' },
  { label: 'Dashboard', href: '/dashboard' },
];

export default function LandingPage() {
  return (
    <main className="retro-page">
      {/* ── Navigation ── */}
      <header className="retro-nav">
        <div className="max-w-6xl mx-auto px-5 h-[76px] flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0">
            <ParichayaLogo size="normal" showText />
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            <a href="#how-it-works" className="retro-nav-link">How it works</a>
            <a href="#why" className="retro-nav-link">Why Parichaya</a>
            <a href="#use-cases" className="retro-nav-link">Use cases</a>
            <a href="#faq" className="retro-nav-link">FAQ</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link href="/sign-in" className="retro-button retro-button--ghost !px-4 !py-2.5 !text-[12px]">
              Log in
            </Link>
            <Link href="/sign-up" className="retro-button !px-4 !py-2.5 !text-[12px]">
              Get started free
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero with intake widget ── */}
      <section className="max-w-4xl mx-auto px-5 pt-14 pb-10 lg:pt-20 text-center">
        <span className="retro-chip retro-chip--orange">
          <span className="w-2 h-2 rounded-full" style={{ background: 'var(--retro-green)' }} />
          Upload your resume &amp; get a review
        </span>

        <h1 className="retro-title text-[42px] sm:text-[58px] lg:text-[66px] mt-6">
          Turn your resume into
          <br />
          <span style={{ color: 'var(--retro-orange)' }}>interview-ready</span> evidence.
        </h1>

        <p className="retro-lede text-lg sm:text-xl mt-6 max-w-2xl mx-auto">
          PARICHAYA scores your resume against the job you want, rehearses the
          interview out loud, and turns the gaps into a plan — with the AI model
          running on your own machine.
        </p>

        {/* Intake widget */}
        <div className="retro-panel mt-9 p-5 sm:p-7 text-left">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="retro-kicker">Start here · takes ~4 minutes</p>
            <span className="retro-chip retro-chip--sand !text-[10px]">No upload leaves this device</span>
          </div>

          <div
            className="mt-4 rounded-2xl border-[3px] border-dashed px-5 py-8 text-center"
            style={{ borderColor: 'var(--retro-ink)', background: 'rgba(226,248,234,.55)' }}
          >
            <div
              className="w-14 h-14 mx-auto grid place-items-center rounded-2xl border-[3px] text-2xl"
              style={{ borderColor: 'var(--retro-ink)', background: 'var(--retro-paper)' }}
              aria-hidden="true"
            >
              📄
            </div>
            <p className="font-black text-lg mt-4">Drop a PDF resume, or paste the text</p>
            <p className="text-sm font-semibold mt-1.5 max-w-md mx-auto" style={{ color: '#3d6154' }}>
              Choose where to start — both paths end in the same audit workspace.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
              <Link href="/sign-up" className="retro-button !px-5 !py-3.5">
                Continue with a resume →
              </Link>
              <Link href="/sign-up" className="retro-button retro-button--green !px-5 !py-3.5">
                Start from an interview
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-4 text-[11px] font-black uppercase tracking-widest" style={{ color: '#3d6154' }}>
            <span>PDF</span>
            <span>·</span>
            <span>Pasted text</span>
            <span>·</span>
            <span>15 career tracks</span>
            <span>·</span>
            <span>Job description matching</span>
          </div>
        </div>

        <ul className="flex flex-wrap justify-center gap-x-3 gap-y-2 mt-6">
          {USPS.map((usp) => (
            <li key={usp} className="retro-chip retro-chip--sand !text-[10px]">{usp}</li>
          ))}
        </ul>
      </section>

      {/* ── Built with / trust strip ── */}
      <section className="border-y-[3px] border-[var(--retro-ink)]" style={{ background: 'rgba(255,253,244,.66)' }}>
        <div className="max-w-6xl mx-auto px-5 py-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <p className="text-[10px] font-black uppercase tracking-[.22em] shrink-0" style={{ color: '#6d8779' }}>
            Built with
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {BUILT_WITH.map((tech) => (
              <span key={tech} className="text-sm font-black" style={{ fontFamily: 'Outfit, sans-serif', color: '#34564a' }}>
                {tech}
              </span>
            ))}
            <span className="retro-chip !text-[9px]">Local first</span>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-5 py-16 lg:py-20 scroll-mt-24">
        <div className="max-w-2xl">
          <p className="retro-kicker">How it works</p>
          <h2 className="retro-title text-[34px] sm:text-[46px] mt-3">
            How to prepare with PARICHAYA.
          </h2>
          <p className="retro-lede text-base mt-4">
            Three steps, one document, and a score you can watch move as you fix things.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5 mt-10">
          {STEPS.map((step) => (
            <article key={step.number} className="retro-card p-6 flex flex-col">
              <span
                className="w-11 h-11 grid place-items-center rounded-full border-[3px] text-lg font-black"
                style={{ borderColor: 'var(--retro-ink)', background: 'var(--retro-mint)' }}
              >
                {step.number}
              </span>
              <h3 className="text-xl font-black mt-5">{step.title}</h3>
              <p className="text-sm leading-relaxed mt-2 flex-1" style={{ color: '#3d6154' }}>
                {step.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* ── Why use PARICHAYA ── */}
      <section id="why" className="border-y-[3px] border-[var(--retro-ink)] scroll-mt-24" style={{ background: 'rgba(255,253,244,.66)' }}>
        <div className="max-w-6xl mx-auto px-5 py-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="retro-kicker">Why Parichaya</p>
            <h2 className="retro-title text-[34px] sm:text-[46px] mt-3">
              Why use PARICHAYA to prepare for a role?
            </h2>
            <p className="retro-lede text-base mt-4">
              One workspace instead of five browser tabs: audit, practice and plan
              read from the same profile.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
            {REASONS.map((reason) => (
              <article key={reason.title} className="retro-card p-6">
                <span className="text-3xl" aria-hidden="true">{reason.icon}</span>
                <h3 className="text-lg font-black mt-4">{reason.title}</h3>
                <p className="text-sm leading-relaxed mt-2" style={{ color: '#3d6154' }}>
                  {reason.body}
                </p>
              </article>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 mt-9">
            <Link href="/sign-up" className="retro-button !px-6 !py-3.5">Get started free</Link>
            <a href="#how-it-works" className="retro-button retro-button--ghost !px-6 !py-3.5">See how it works</a>
          </div>
        </div>
      </section>

      {/* ── Routes / formats ── */}
      <section className="max-w-6xl mx-auto px-5 py-16 lg:py-20">
        <div className="grid lg:grid-cols-[1fr_1.05fr] gap-10 items-start">
          <div>
            <p className="retro-kicker">Every route</p>
            <h2 className="retro-title text-[32px] sm:text-[42px] mt-3">
              Built for the role you are actually chasing.
            </h2>
            <p className="retro-lede mt-4">
              Each track has its own roadmap, keyword set and interview question bank.
              Pick a direction now, change it whenever the target changes.
            </p>
            <Link href="/sign-up" className="retro-button !px-6 !py-3.5 mt-7">
              Choose a track →
            </Link>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {ROUTES.map((route) => (
              <span
                key={route}
                className="px-4 py-2 rounded-full text-xs font-extrabold border-2"
                style={{ borderColor: 'var(--retro-ink)', background: 'var(--retro-paper)' }}
              >
                {route}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Instant results split ── */}
      <section className="border-y-[3px] border-[var(--retro-ink)]" style={{ background: 'var(--retro-mint)' }}>
        <div className="max-w-6xl mx-auto px-5 py-16 lg:py-20 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="retro-kicker">Instant feedback</p>
            <h2 className="retro-title text-[32px] sm:text-[42px] mt-3">
              A scored review in about a minute.
            </h2>
            <p className="retro-lede mt-4">
              Your own hardware does the inference, so there is no queue and no
              upload step — paste, run, read, revise.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm font-bold" style={{ color: '#34564a' }}>
              {[
                'No waiting room, no trial minutes',
                'Works with long, multi-page resumes',
                'Re-run as often as you edit',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="text-[var(--retro-green-dark)]">→</span>{item}
                </li>
              ))}
            </ul>
            <Link href="/sign-up" className="retro-button !px-6 !py-3.5 mt-7">
              Run your first audit →
            </Link>
          </div>

          <div className="retro-panel p-5 sm:p-6">
            <div className="flex items-center justify-between border-b-[3px] border-[var(--retro-ink)] pb-3 mb-4">
              <div>
                <p className="retro-kicker">Resume audit · sample</p>
                <p className="font-black text-lg mt-1">Product Designer · Mid</p>
              </div>
              <span className="retro-chip retro-chip--sand !text-[10px]">82 / 100</span>
            </div>

            {[
              ['Keyword coverage', 88],
              ['Measurable impact', 74],
              ['X-Y-Z structure', 91],
              ['Action verbs', 80],
            ].map(([label, value]) => (
              <div key={label} className="mb-3.5 last:mb-0">
                <div className="flex justify-between text-[11px] font-extrabold uppercase tracking-wide mb-1">
                  <span style={{ color: '#3d6154' }}>{label}</span>
                  <span>{value}%</span>
                </div>
                <div className="h-2.5 rounded-full border-2 border-[var(--retro-ink)] bg-[#fff6dd] overflow-hidden">
                  <div className="h-full" style={{ width: `${value}%`, background: 'var(--retro-green)' }} />
                </div>
              </div>
            ))}

            <div className="mt-4 rounded-2xl border-[3px] border-[var(--retro-ink)] bg-[#fff6dd] p-4">
              <p className="retro-kicker mb-2">Suggested rewrite</p>
              <p className="text-xs font-semibold leading-relaxed" style={{ color: '#3d6154' }}>
                “Worked on frontend UI tasks” →{' '}
                <span className="font-extrabold" style={{ color: 'var(--retro-ink)' }}>
                  “Rebuilt checkout flow in React, cutting drop-off 18% across 4 releases.”
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Use cases ── */}
      <section id="use-cases" className="max-w-6xl mx-auto px-5 py-16 lg:py-20 scroll-mt-24">
        <div className="max-w-2xl">
          <p className="retro-kicker">Use cases</p>
          <h2 className="retro-title text-[34px] sm:text-[46px] mt-3">Where people start.</h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-9">
          {USE_CASES.map((item) => (
            <article key={item.title} className="retro-card p-6">
              <span className="text-2xl" aria-hidden="true">{item.icon}</span>
              <h3 className="text-lg font-black mt-3">{item.title}</h3>
              <p className="text-sm leading-relaxed mt-2" style={{ color: '#3d6154' }}>
                {item.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* ── Explainer blocks ── */}
      <section className="border-y-[3px] border-[var(--retro-ink)]" style={{ background: 'rgba(255,253,244,.7)' }}>
        <div className="max-w-4xl mx-auto px-5 py-16 lg:py-20 space-y-10">
          {EXPLAINERS.map((block) => (
            <article key={block.title}>
              <h2 className="text-[26px] sm:text-[32px] font-black">{block.title}</h2>
              <p className="text-base leading-relaxed mt-3" style={{ color: '#3d6154' }}>
                {block.body}
              </p>
            </article>
          ))}
          <div>
            <Link href="/sign-up" className="retro-button !px-6 !py-3.5">
              Create your profile →
            </Link>
          </div>
        </div>
      </section>

      {/* ── Privacy ── */}
      <section id="privacy" className="max-w-6xl mx-auto px-5 py-16 lg:py-20 grid lg:grid-cols-[.95fr_1.05fr] gap-10 items-center scroll-mt-24">
        <div>
          <p className="retro-kicker">Privacy</p>
          <h2 className="retro-title text-[32px] sm:text-[42px] mt-3">
            Your resume stays on your machine.
          </h2>
          <p className="retro-lede mt-4">
            Job hunting already asks you to hand over your work history. This is the
            one place that does not ask for it back.
          </p>

          <ul className="mt-6 space-y-3">
            {[
              'PDF text extracted in the browser, not on a server',
              'Inference against your own local Ollama instance',
              'Profiles, missions and history kept in IndexedDB',
              'No analytics, no ad pixels, no third-party AI keys',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm font-semibold" style={{ color: '#3d6154' }}>
                <span
                  className="mt-0.5 w-5 h-5 shrink-0 grid place-items-center rounded-full border-2 border-[var(--retro-ink)] text-[10px] font-black"
                  style={{ background: 'var(--retro-mint)' }}
                >
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="retro-panel p-7 lg:p-8" style={{ background: 'var(--retro-ink)' }}>
          <p className="retro-kicker" style={{ color: 'var(--retro-mint)' }}>Data flow, end to end</p>
          <div className="mt-6 space-y-3">
            {[
              ['01', 'You paste or upload a resume', 'Stays in the tab'],
              ['02', 'Browser extracts the text', 'No upload request'],
              ['03', 'Local model scores it', '127.0.0.1:11434'],
              ['04', 'Feedback returns to you', 'Nothing stored remotely'],
            ].map(([n, label, meta]) => (
              <div
                key={n}
                className="flex items-center gap-4 rounded-2xl px-4 py-3.5 border-2"
                style={{ borderColor: 'rgba(226,248,234,.45)', background: 'rgba(255,253,244,.06)' }}
              >
                <span className="text-[11px] font-black" style={{ color: 'var(--retro-orange)' }}>{n}</span>
                <span className="flex-1 text-sm font-bold" style={{ color: '#fffdf4' }}>{label}</span>
                <span className="text-[10px] font-black uppercase tracking-wider" style={{ color: 'var(--retro-mint)' }}>
                  {meta}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[11px] font-bold uppercase tracking-widest mt-6" style={{ color: 'var(--retro-mint)' }}>
            Private by default · not a setting
          </p>
        </div>
      </section>

      {/* ── Team note ── */}
      <section className="border-y-[3px] border-[var(--retro-ink)]" style={{ background: 'var(--retro-mint)' }}>
        <div className="max-w-4xl mx-auto px-5 py-14 text-center">
          <p className="retro-kicker">From the team</p>
          <p className="text-2xl sm:text-3xl font-black leading-snug mt-4" style={{ fontFamily: 'Outfit, sans-serif' }}>
            “Your resume is evidence. Our job is to stop good work from being
            filtered out by a keyword list.”
          </p>
          <p className="text-[11px] font-black uppercase tracking-[.2em] mt-5" style={{ color: 'var(--retro-green-dark)' }}>
            PARICHAYA · built for the applicant, not the recruiter
          </p>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="max-w-3xl mx-auto px-5 py-16 lg:py-20 scroll-mt-24">
        <p className="retro-kicker">FAQ</p>
        <h2 className="retro-title text-[34px] sm:text-[44px] mt-3">Frequently asked questions.</h2>
        <div className="mt-8">
          {FAQS.map((item) => (
            <details key={item.q} className="retro-faq">
              <summary>{item.q}</summary>
              <p className="px-4 py-4 text-sm leading-relaxed font-medium" style={{ color: '#3d6154' }}>
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* ── Link lists ── */}
      <section className="border-y-[3px] border-[var(--retro-ink)]" style={{ background: 'rgba(255,253,244,.7)' }}>
        <div className="max-w-6xl mx-auto px-5 py-12 grid sm:grid-cols-2 gap-10">
          <div>
            <p className="retro-kicker mb-3">Popular starting points</p>
            <ul className="space-y-2 text-sm font-bold">
              {STARTING_POINTS.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="retro-link">{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="retro-kicker mb-3">Related tools</p>
            <ul className="space-y-2 text-sm font-bold">
              {RELATED_TOOLS.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="retro-link">{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Closing CTA ── */}
      <section className="max-w-6xl mx-auto px-5 py-16 lg:py-20">
        <div className="retro-panel px-7 py-10 lg:px-12 lg:py-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div>
            <p className="retro-kicker">Start where you are</p>
            <h2 className="retro-title text-[30px] sm:text-[40px] mt-3 max-w-xl">
              One audit is enough to know what to fix first.
            </h2>
            <p className="text-sm font-semibold mt-3" style={{ color: '#3d6154' }}>
              Free, local, and it takes about four minutes.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link href="/sign-up" className="retro-button !px-6 !py-4">
              Create your profile →
            </Link>
            <Link href="/sign-in" className="retro-button retro-button--ghost !px-6 !py-4">
              Log in
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t-[3px] border-[var(--retro-ink)]" style={{ background: 'rgba(255,250,236,.9)' }}>
        <div className="max-w-6xl mx-auto px-5 py-12 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <ParichayaLogo size="normal" showText />
            <p className="text-sm font-medium mt-4 max-w-xs" style={{ color: '#3d6154' }}>
              AI career preparation that runs on your machine — resume audits, mock
              interviews and roadmaps with nothing sent to the cloud.
            </p>
          </div>

          <div>
            <p className="retro-kicker mb-3">Product</p>
            <ul className="space-y-2 text-sm font-bold">
              <li><a href="#why" className="hover:underline">Why Parichaya</a></li>
              <li><a href="#how-it-works" className="hover:underline">How it works</a></li>
              <li><a href="#use-cases" className="hover:underline">Use cases</a></li>
              <li><Link href="/sign-up" className="hover:underline">Create a profile</Link></li>
              <li><Link href="/sign-in" className="hover:underline">Log in</Link></li>
            </ul>
          </div>

          <div>
            <p className="retro-kicker mb-3">Good to know</p>
            <ul className="space-y-2 text-sm font-bold">
              <li><a href="#privacy" className="hover:underline">Privacy model</a></li>
              <li><a href="#faq" className="hover:underline">FAQ</a></li>
              <li className="text-xs font-semibold pt-1" style={{ color: '#6d8779' }}>
                Requires Ollama with qwen2.5:3b
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t-2 border-[rgba(23,59,50,.3)]">
          <div className="max-w-6xl mx-auto px-5 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-widest" style={{ color: '#6d8779' }}>
            <span>© {new Date().getFullYear()} Parichaya AURA 2.0</span>
            <span>Local AI · no cloud calls</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
