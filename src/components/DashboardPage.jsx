'use client';
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import { motion, AnimatePresence } from 'framer-motion';
import {
  getMissions, createMission,
  getDSAProgress, getSoftSkillHistory, getInterviews,
  getATSResults, getEvidenceGraph,
  getSkills, getWeeklyActivity, getActivityLog,
  getSettings, saveSettings,
} from '@/lib/db';
import { generateText } from '@/lib/ollamaService';
import { DSA_PROBLEMS } from '@/lib/dsaProblemSet';

// Every score is measured from stored assessment evidence. A new account has
// none of it yet, so the dashboard starts at 0 instead of inventing numbers.
const EMPTY_SCORES = { technical: 0, communication: 0, projects: 0, resume: 0, interview: 0 };

const SKILL_ROWS = [
  { key: 'technical', name: 'Technical', color: 'var(--retro-orange)' },
  { key: 'communication', name: 'Communication', color: 'var(--retro-teal)' },
  { key: 'projects', name: 'Projects', color: 'var(--retro-orange-dark)' },
  { key: 'resume', name: 'Resume', color: 'var(--retro-teal-dark)' },
  { key: 'interview', name: 'Interview', color: 'var(--retro-orange)' },
];

const READINESS_CATS = [
  { key: 'resume', label: 'Resume', color: 'var(--retro-teal)' },
  { key: 'interview', label: 'Interview', color: 'var(--retro-orange)' },
  { key: 'technical', label: 'Technical', color: 'var(--retro-teal-dark)' },
  { key: 'communication', label: 'Communication', color: 'var(--retro-orange-dark)' },
  { key: 'projects', label: 'Projects', color: 'var(--retro-teal)' },
];

const INTAKE_PROMPT_KEY = 'parichaya_intake_prompt_seen';

const latestBy = (items = []) =>
  [...items].sort((a, b) =>
    (b.createdAt || b.completedAt || b.lastSubmittedAt || 0) -
    (a.createdAt || a.completedAt || a.lastSubmittedAt || 0)
  )[0];

const QUICK_ACTIONS = [
  { label: 'ATS Scan', icon: '📊', href: '/ats', accent: '--retro-orange-dark' },
  { label: 'Interview', icon: '🎤', href: '/interview', accent: '--retro-teal-dark' },
  { label: 'Roadmap', icon: '🗺️', href: '/roadmap', accent: '--retro-orange-dark' },
  { label: 'Arena', icon: '🎮', href: '/arena', accent: '--retro-teal-dark' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

function ReadinessRing({ score }) {
  const r = 60;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <div
      className="relative flex items-center justify-center rounded-full border-[4px] border-[var(--retro-ink)] retro-pop shrink-0"
      style={{ width: 176, height: 176, background: '#ffffff' }}
    >
      <svg width="152" height="152" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={r} fill="none" stroke="#e6dcc2" strokeWidth="12" />
        <motion.circle
          cx="80" cy="80" r={r} fill="none"
          stroke="var(--retro-orange)" strokeWidth="12"
          strokeLinecap="butt"
          initial={{ strokeDasharray: `0 ${circ}` }}
          animate={{ strokeDasharray: `${dash} ${circ}` }}
          transition={{ duration: 1.5, ease: 'easeOut', delay: 0.2 }}
          strokeDashoffset={circ * 0.25}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-black font-mono" style={{ color: 'var(--retro-ink)' }}>{score}%</span>
        <span className="mt-1 text-[10px] font-black tracking-widest uppercase" style={{ color: 'var(--retro-orange-dark)' }}>Readiness</span>
      </div>
    </div>
  );
}

function MiniMissionCard({ mission, onGo }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.995 }}
      className="retro-slab retro-slab--hover p-4 cursor-pointer"
      onClick={onGo}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <span className="retro-tag retro-tag--orange mb-2">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--retro-orange)' }} />
            Active mission
          </span>
          <h3 className="text-base font-black uppercase" style={{ fontFamily: 'Outfit, sans-serif', color: 'var(--retro-ink)' }}>
            {mission.title}
          </h3>
        </div>
        <div className="retro-tag retro-pop" style={{ background: 'var(--retro-teal-soft)', color: 'var(--retro-teal-dark)' }}>
          +{mission.xpBounty} XP
        </div>
      </div>
      <p className="text-xs leading-relaxed mb-3" style={{ color: 'var(--text-secondary)' }}>
        {mission.taskDescription}
      </p>
      <div className="flex items-center justify-between gap-3 pt-3" style={{ borderTop: '2px dashed var(--retro-ink)' }}>
        <span className="retro-tag retro-tag--ink">{mission.difficulty}</span>
        <span className="text-xs font-black uppercase tracking-wide" style={{ color: 'var(--retro-orange-dark)' }}>
          Launch sequence →
        </span>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const { user, updateUser } = useAuth();
  const router = useRouter();

  const [missions, setMissions] = useState([]);
  const [dsaCount, setDsaCount] = useState(0);
  const [softSkillCount, setSoftSkillCount] = useState(0);
  const [interviewCount, setInterviewCount] = useState(0);
  const [currentRole, setCurrentRole] = useState('Full Stack Developer');
  const [greeting, setGreeting] = useState('YOUR CAREER NOTEBOOK');
  const [scores, setScores] = useState(EMPTY_SCORES);
  const [showIntakePrompt, setShowIntakePrompt] = useState(false);
  const [arcadeXP, setArcadeXP] = useState(0);
  const [arcadeLevel, setArcadeLevel] = useState(1);
  const [weekly, setWeekly] = useState([]);
  const [nextAction, setNextAction] = useState(null);
  const [nextActionLoading, setNextActionLoading] = useState(false);
  const [statusOpen, setStatusOpen] = useState(true);
  const [activityFeed, setActivityFeed] = useState([]);

  useEffect(() => {
    if (!user) { router.push('/'); return; }
    loadDashboardData();
  }, [user]);

  const loadDashboardData = useCallback(async () => {
    if (!user?.email) return;
    try {
      if (user.targetRole) setCurrentRole(user.targetRole);

      let mList = await getMissions(user.email);
      if (!mList || mList.length === 0) {
        const init = [
          { id: 'm-1', title: 'Query Quest', category: 'Technical', skillGap: 'Database Optimization', taskDescription: 'Diagnose slow queries and restructure composite indexes.', difficulty: 'Intermediate', xpBounty: 120, targetUrl: '/arena' },
          { id: 'm-2', title: 'Sliding Window Drill', category: 'DSA', skillGap: 'Two Pointers', taskDescription: 'Solve Longest Substring Without Repeating Characters in the DSA Studio.', difficulty: 'Medium', xpBounty: 100, targetUrl: '/arena' },
          { id: 'm-3', title: 'STAR Mastery', category: 'Soft Skills', skillGap: 'Executive Presence', taskDescription: 'Complete 1 Mock Interview with sub-3 filler words.', difficulty: 'Intermediate', xpBounty: 150, targetUrl: '/interview' },
        ];
        for (const m of init) await createMission(user.email, m);
        mList = await getMissions(user.email);
      }
      setMissions(mList);

      const [dsa, ss, iv, ats, evidence] = await Promise.all([
        getDSAProgress(user.email),
        getSoftSkillHistory(user.email),
        getInterviews(user.email),
        getATSResults(user.email),
        getEvidenceGraph(user.email),
      ]);

      const dsaList = Array.isArray(dsa) ? dsa : [];
      const ssList = Array.isArray(ss) ? ss : [];
      const ivList = Array.isArray(iv) ? iv : [];
      const atsList = Array.isArray(ats) ? ats : [];
      const evidenceList = Array.isArray(evidence) ? evidence : [];

      setDsaCount(dsaList.filter(p => p.solved).length);
      setSoftSkillCount(ssList.length);
      setInterviewCount(ivList.length);

      const solved = dsaList.filter(p => p.solved).length;
      const dsaScore = DSA_PROBLEMS.length
        ? Math.round((solved / DSA_PROBLEMS.length) * 100)
        : 0;
      const verifiedProjects = evidenceList.filter(
        e => e.confidence === 'High' || e.confidence === 'Medium'
      ).length;

      const nextScores = {
        technical: dsaScore,
        communication: Math.round(latestBy(ssList)?.overallScore || 0),
        projects: Math.min(100, verifiedProjects * 20),
        resume: Math.round(latestBy(atsList)?.score || 0),
        interview: Math.round(latestBy(ivList)?.overallScore || 0),
      };
      setScores(nextScores);

      const assessed = Object.values(nextScores).some(v => v > 0);

      // Arcade rank from skills store
      try {
        const skills = await getSkills(user.email);
        setArcadeXP(skills?.arenaXP || skills?.totalXP || 0);
        setArcadeLevel(Math.floor(((skills?.arenaXP || skills?.totalXP || 0)) / 500) + 1);
      } catch {}

      // Weekly activity timeline
      try {
        const w = await getWeeklyActivity(user.email);
        setWeekly(w);
        // Build activity feed from recent activity log
        const log = await getActivityLog(user.email, 7);
        setActivityFeed(log.slice(-12).reverse());
      } catch {}

      if (!assessed) {
        const alreadyPrompted = typeof window !== 'undefined' &&
          sessionStorage.getItem(INTAKE_PROMPT_KEY);
        if (!alreadyPrompted) setShowIntakePrompt(true);
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
    }
  }, [user?.email]);

  const dismissIntakePrompt = () => {
    setShowIntakePrompt(false);
    try { sessionStorage.setItem(INTAKE_PROMPT_KEY, '1'); } catch {}
  };

  const startAssessment = () => {
    dismissIntakePrompt();
    router.push('/counselor');
  };

  // Next Best Action (cached daily)
  useEffect(() => {
    if (!user?.email) return;
    (async () => {
      try {
        const s = await getSettings(user.email);
        const today = new Date().toISOString().slice(0,10);
        if (s.nextAction && s.nextActionDate === today) {
          setNextAction(s.nextAction);
          return;
        }
        setNextActionLoading(true);
        const metrics = JSON.stringify({ scores, xp, level, missions: missions.length, dsaCount, interviewCount });
        const text = await generateText(`Given these metrics ${metrics}, suggest ONE next action for the user. Reply with one sentence plus a link target like /arena or /ats or /roadmap or /counselor/interview. Format: "<sentence> | <path>"`, { model: 'qwen2.5:3b' });
        const action = text || 'Review your latest ATS scan and fill keyword gaps. | /ats';
        setNextAction(action);
        await saveSettings(user.email, { nextAction: action, nextActionDate: today });
      } catch (e) {
        setNextAction('Complete a mock interview to boost communication. | /counselor/interview');
      } finally {
        setNextActionLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email, scores]);

  const xp = user?.xp || 0;
  const level = user?.level || 1;
  const nextLevelXP = level * 500;
  const xpProgress = Math.min(100, Math.round((xp % 500) / 5));
  const readiness = Math.round(
    READINESS_CATS.reduce((sum, c) => sum + (scores[c.key] || 0), 0) / READINESS_CATS.length
  );
  const featuredMission = missions[0];
  const weakestSkill = READINESS_CATS
    .filter(category => scores[category.key] > 0)
    .sort((left, right) => scores[left.key] - scores[right.key])[0];

  return (
    <AppShell>
      <motion.div
        className="retro-page retro-studio p-6 lg:p-8 max-w-7xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {/* ─── HEADER ─── */}
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-start gap-4">
            <span className="retro-sticker shrink-0" aria-hidden="true">🎯</span>
            <div>
              <p className="retro-kicker mb-2 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--retro-orange)' }} /> {greeting}
              </p>
              <h1 className="retro-title text-3xl md:text-4xl mt-1">
                Welcome back, <span className="retro-highlight">{user?.name?.split(' ')[0] || 'Operator'}</span>
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <span className="text-[11px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>Target role</span>
                <span className="retro-tag retro-tag--orange">{currentRole}</span>
              </div>
            </div>
          </div>

          {/* Level + XP HUD Element */}
          <div className="retro-slab retro-slab--tight flex items-center gap-4 px-4 py-3 shrink-0">
            <span className="retro-sticker retro-sticker--sm font-mono font-black" title={`Level ${level}`}>{level}</span>
            <div>
              <div className="text-sm font-bold mb-1.5 font-mono" style={{ color: 'var(--retro-ink)' }}>
                {xp} <span className="text-xs opacity-60">XP</span>
              </div>
              <div className="w-32 h-2.5 rounded-full overflow-hidden border-2" style={{ background: '#e6dcc2', borderColor: 'var(--retro-ink)' }}>
                <motion.div
                  className="h-full"
                  style={{ background: 'var(--retro-orange)' }}
                  initial={{ width: 0 }}
                  animate={{ width: `${xpProgress}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
              </div>
              <div className="text-[9px] uppercase tracking-wide mt-1.5 font-mono" style={{ color: 'var(--text-muted)' }}>{nextLevelXP - (xp % 500)} TO NEXT</div>
            </div>
            <div className="border-l-2 pl-3 ml-1" style={{ borderColor: 'var(--retro-ink)' }}>
              <div className="text-[9px] uppercase tracking-wider font-mono" style={{ color: 'var(--text-muted)' }}>Arcade</div>
              <div className="text-sm font-black font-mono" style={{ color: 'var(--retro-ink)' }}>Lvl {arcadeLevel}</div>
              <div className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>{arcadeXP} XP</div>
            </div>
          </div>
        </motion.div>

        {/* ─── WEEKLY TIMELINE ─── */}
        <motion.div variants={itemVariants} className="retro-slab p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-black uppercase tracking-wider" style={{ color: 'var(--retro-ink)' }}>This week</h2>
            <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
              {weekly.reduce((a,d)=>a+(d.entries?.filter(e=>/scan/i.test(e.type||'')).length||0),0)} scans · {weekly.reduce((a,d)=>a+(d.entries?.filter(e=>/interview/i.test(e.type||'')).length||0),0)} interviews · {weekly.reduce((a,d)=>a+(d.entries?.reduce((s,e)=>s+(e.xp||0),0)||0),0)} XP
            </span>
          </div>
          <div className="flex items-center gap-3 h-8">
            {weekly.map((d, i) => (
              <div key={i} className="flex flex-col items-center gap-1 flex-1">
                <div
                  className="w-3 h-3 rounded-full border-2"
                  style={{
                    background: d.count > 0 ? 'var(--retro-teal)' : '#e6dcc2',
                    borderColor: 'var(--retro-ink)',
                  }}
                />
                <span className="text-[8px] font-mono" style={{ color: 'var(--text-muted)' }}>{d.date.slice(5)}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ─── STATUS STRIP (collapsible) ─── */}
        <motion.div variants={itemVariants} className="retro-slab p-3 mb-6">
          <button onClick={() => setStatusOpen(o => !o)} className="flex items-center justify-between w-full text-left">
            <span className="text-xs font-black uppercase tracking-wider" style={{ color: 'var(--retro-ink)' }}>Status</span>
            <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>{statusOpen ? '▲' : '▼'}</span>
          </button>
          <AnimatePresence initial={false}>
            {statusOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="pt-3 flex flex-wrap gap-3 text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
                  <span>Level {level}</span>
                  <span>·</span>
                  <span>{xp} XP</span>
                  <span>·</span>
                  <span>Readiness {readiness}%</span>
                  <span>·</span>
                  <span>DSA {dsaCount}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ─── MAIN GRID ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left column */}
          <div className="lg:col-span-8 space-y-6">

            {/* TODAY'S FOCUS — featured mission */}
            <motion.div variants={itemVariants}>
              <h2 className="retro-slab-title text-lg mb-3">Today&apos;s focus</h2>
              {featuredMission ? (
                <MiniMissionCard
                  mission={featuredMission}
                  onGo={() => router.push(featuredMission.targetUrl || '/arena')}
                />
              ) : (
                <motion.div
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.995 }}
                  className="retro-slab retro-slab--hover p-5 cursor-pointer"
                  onClick={() => router.push('/counselor')}
                >
                  <span className="retro-tag retro-tag--teal mb-2">System initialization</span>
                  <h3 className="text-base font-black uppercase" style={{ fontFamily: 'Outfit, sans-serif', color: 'var(--retro-ink)' }}>
                    Complete your career intake
                  </h3>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Provide telemetry so PARICHAYA can build your personalized HUD.</p>
                  <span className="inline-block mt-3 text-xs font-black uppercase tracking-wide" style={{ color: 'var(--retro-orange-dark)' }}>Initialize →</span>
                </motion.div>
              )}
            </motion.div>

            {/* Quick actions */}
            <motion.div variants={itemVariants}>
              <h2 className="retro-slab-title text-lg mb-3">Choose a workshop</h2>
              <div className="flex gap-3 overflow-x-auto pb-2 -mx-2 px-2">
                {QUICK_ACTIONS.map((a, i) => (
                  <motion.button
                    key={a.label}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => router.push(a.href)}
                    className="retro-slab retro-slab--tight retro-slab--hover flex items-center gap-2 h-14 px-4 shrink-0 text-sm"
                  >
                    <span className="text-lg">{a.icon}</span>
                    <span className="font-black uppercase tracking-wide whitespace-nowrap" style={{ color: `var(${a.accent})` }}>{a.label}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Skill Snapshot */}
            <motion.div variants={itemVariants} className="retro-slab p-6">
              <h2 className="retro-slab-title text-lg mb-5">Your readiness snapshot</h2>
              <div className="space-y-5">
                {SKILL_ROWS.map((skill, i) => {
                  const value = scores[skill.key] || 0;
                  return (
                  <div key={skill.key}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-black uppercase tracking-wide" style={{ color: 'var(--retro-ink)' }}>{skill.name}</span>
                      <span className="text-xs font-black font-mono" style={{ color: value > 0 ? skill.color : 'var(--text-muted)' }}>{value}%</span>
                    </div>
                    <div className="h-2.5 rounded-full overflow-hidden border-2" style={{ background: '#e6dcc2', borderColor: 'var(--retro-ink)' }}>
                      <motion.div
                        className="h-full"
                        style={{ background: skill.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${value}%` }}
                        transition={{ duration: 1, delay: 0.3 + (i * 0.1), ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                  );
                })}
              </div>
            </motion.div>

          </div>

          {/* Right column */}
          <div className="lg:col-span-4 space-y-6">

            {/* Career Readiness Ring */}
            <motion.div variants={itemVariants} className="retro-slab p-6 flex flex-col items-center">
              <h2 className="retro-slab-title text-lg mb-5 w-full">Career readiness</h2>
              <ReadinessRing score={readiness} />
              <div className="w-full mt-6 space-y-3">
                {READINESS_CATS.map((cat, i) => {
                  const value = scores[cat.key] || 0;
                  return (
                  <div key={cat.label} className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-black uppercase tracking-wide" style={{ color: 'var(--retro-ink)' }}>{cat.label}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 rounded-full overflow-hidden border-2" style={{ background: '#e6dcc2', borderColor: 'var(--retro-ink)' }}>
                        <motion.div
                          className="h-full"
                          style={{ background: cat.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${value}%` }}
                          transition={{ duration: 0.8, delay: 0.5 + (i * 0.1) }}
                        />
                      </div>
                      <span className="text-[10px] font-black font-mono w-6 text-right" style={{ color: value > 0 ? cat.color : 'var(--text-muted)' }}>{value}</span>
                    </div>
                  </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Next Best Action */}
            <motion.div variants={itemVariants} className="retro-slab p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="retro-tag retro-tag--orange">Next action</span>
              </div>
              <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--retro-ink)' }}>
                {nextActionLoading ? 'Thinking…' : (nextAction ? nextAction.split('|')[0].trim() : 'Loading suggestion…')}
              </p>
              <button
                onClick={() => router.push((nextAction?.split('|')[1] || '/ats').trim())}
                className="retro-button retro-button--ghost text-xs"
              >
                DO IT →
              </button>
            </motion.div>

            {/* AI Recommendation */}
            <motion.div
              variants={itemVariants}
              className="retro-slab retro-slab--teal p-5"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="retro-sticker retro-sticker--sm retro-sticker--mint">🤖</span>
                <span className="retro-tag retro-tag--ink">Coach&apos;s note</span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--retro-ink)' }}>
                {weakestSkill
                  ? <>Your lowest measured area is <span className="font-extrabold">{weakestSkill.label} ({scores[weakestSkill.key]}%)</span>. Focus your next practice session there; new assessments update this recommendation automatically.</>
                  : <>You have no assessment data yet — every score above is <span className="font-extrabold">0%</span>. Run the AI counsellor intake so PARICHAYA can measure your actual strengths.</>}
              </p>
            </motion.div>

            {/* Activity feed */}
            <motion.div variants={itemVariants} className="retro-slab p-4">
              <h2 className="retro-slab-title text-lg mb-3">Activity feed</h2>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {activityFeed.length === 0 && (
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>No recent activity.</p>
                )}
                {activityFeed.map((a, i) => (
                  <div key={i} className="text-xs font-mono flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                    <span>{new Date(a.timestamp).toTimeString().slice(0,5)}</span>
                    <span>⚔️</span>
                    <span className="truncate">{a.gameName || a.title || a.type || 'Activity'} — +{a.xp || 0} XP</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* All Missions */}
            {missions.length > 1 && (
              <motion.div variants={itemVariants}>
                <h2 className="retro-slab-title text-lg mb-3">Mission log</h2>
                <div className="space-y-2.5">
                  {missions.slice(1).map((m, idx) => (
                    <motion.div
                      key={m.id}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.995 }}
                      onClick={() => router.push(m.targetUrl || '/arena')}
                      className="retro-slab retro-slab--tight retro-slab--hover flex items-center gap-3 px-4 py-3 cursor-pointer"
                    >
                      <span className={`retro-sticker retro-sticker--sm ${idx % 2 === 0 ? 'retro-sticker--mint' : 'retro-sticker--sand'} font-mono font-black`}>
                        {idx + 2}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black uppercase truncate" style={{ color: 'var(--retro-ink)' }}>{m.title}</p>
                        <p className="text-[9px] uppercase tracking-wider mt-1" style={{ color: 'var(--text-muted)' }}>{m.category} · {m.difficulty}</p>
                      </div>
                      <span className="retro-tag retro-tag--orange retro-pop--sm shrink-0">+{m.xpBounty}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {/* First-run intake prompt — only for accounts with no assessment evidence */}
      {showIntakePrompt && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          style={{ background: 'rgba(17, 23, 20, 0.55)' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="intake-prompt-title"
        >
          <div className="retro-page w-full max-w-lg">
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="retro-slab p-6"
            >
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="retro-tag retro-tag--orange">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--retro-orange)' }} />
                  Coach&apos;s note
                </span>
                <button
                  type="button"
                  onClick={dismissIntakePrompt}
                  aria-label="Dismiss"
                  className="text-lg font-black leading-none px-2 py-1"
                  style={{ color: 'var(--retro-ink)' }}
                >
                  ×
                </button>
              </div>

              <h2 id="intake-prompt-title" className="retro-title text-2xl mb-2">
                No readiness data yet.
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                You haven&apos;t taken any assessment — no resume audit, mock interview,
                DSA drill or communication game — so your readiness stays at{' '}
                <span className="font-extrabold" style={{ color: 'var(--retro-ink)' }}>0%</span>.
                Run the AI counsellor intake and PARICHAYA will assess you for real.
              </p>

              <div className="flex flex-wrap gap-3 mt-5">
                <button type="button" onClick={startAssessment} className="retro-button">
                  Assess me now →
                </button>
                <button type="button" onClick={dismissIntakePrompt} className="retro-button retro-button--ghost">
                  Later
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
