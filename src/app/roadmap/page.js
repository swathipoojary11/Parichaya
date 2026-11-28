'use client';
import { Suspense, useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
import { useAuth } from '@/contexts/AuthContext';
import { addXP, getSettings, logActivity, saveSettings } from '@/lib/db';
import { ROLES } from '@/lib/roleData';
import { useRouter, useSearchParams } from 'next/navigation';

const TARGET_ROLES = [
  'Full-Stack Software Engineer',
  'AI / Machine Learning Engineer',
  'Frontend UI/UX Engineer',
  'Backend Systems Architect',
  'Cloud & DevOps Engineer',
  'Cybersecurity Specialist',
  'Data Engineer & Big Data',
  'Mobile App Developer (iOS/Android)',
  'QA & Automation Engineer',
  'Embedded Systems Engineer',
  'Product Manager (Tech)',
  'Product Designer (UI/UX)',
  'Solutions Architect',
  'Technical Program Manager',
  'Site Reliability Engineer (SRE)'
];

const ROADMAP_DATA = {
  'Full-Stack Software Engineer': [
    {
      level: 1,
      title: 'Level 1: Core Fundamentals & Modern JavaScript',
      desc: 'Event loop, asynchronous patterns, modern DOM, semantic HTML & CSS architecture.',
      xpReward: 150,
      badge: '📜 JS Architect',
      tasks: [
        { id: 'fs-1-1', title: 'Master Event Loop, Microtasks & Macrotasks execution order', done: true },
        { id: 'fs-1-2', title: 'Practice ES6+ closures, prototypes, and memory lifecycle', done: true },
        { id: 'fs-1-3', title: 'Construct responsive layouts using Tailwind CSS grid and flex tokens', done: false }
      ],
      resources: [
        { title: 'JavaScript.info (Deep-dive Modern JS)', url: 'https://javascript.info' },
        { title: 'Frontend Developer Roadmap', url: 'https://roadmap.sh/frontend' }
      ]
    },
    {
      level: 2,
      title: 'Level 2: Full-Stack Frameworks & Database Modeling',
      desc: 'Next.js App Router, Server Components vs Client Components, SQL indexing & caching.',
      xpReward: 200,
      badge: '🚀 Stack Master',
      tasks: [
        { id: 'fs-2-1', title: 'Build Next.js App Router application with SSR and dynamic routing', done: false },
        { id: 'fs-2-2', title: 'Optimize relational queries in PostgreSQL and inspect EXPLAIN ANALYZE', done: false },
        { id: 'fs-2-3', title: 'Configure client-side persistence using IndexedDB / idb library', done: false }
      ],
      resources: [
        { title: 'Next.js Official Documentation', url: 'https://nextjs.org/docs' },
        { title: 'PostgreSQL Indexing Mastery', url: 'https://www.postgresqltutorial.com' }
      ]
    },
    {
      level: 3,
      title: 'Level 3: System Design & Production Reliability',
      desc: 'Microservices, REST vs GraphQL, Redis caching, Docker containerization, CI/CD pipelines.',
      xpReward: 300,
      badge: '⚡ Distributed Systems',
      tasks: [
        { id: 'fs-3-1', title: 'Containerize full-stack application with multi-stage Dockerfile', done: false },
        { id: 'fs-3-2', title: 'Implement rate limiting and Redis caching layer to protect APIs', done: false },
        { id: 'fs-3-3', title: 'Solve 10 LeetCode Medium Sliding Window and Two Pointer problems', done: false }
      ],
      resources: [
        { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' },
        { title: 'Docker Official Getting Started Guide', url: 'https://docs.docker.com/get-started' }
      ]
    },
    {
      level: 4,
      title: 'Level 4: Executive Interview Mastery & Portfolio Polish',
      desc: 'STAR behavioral mastery, Google X-Y-Z resume optimization, live coding drills.',
      xpReward: 400,
      badge: '👑 Production Ready',
      tasks: [
        { id: 'fs-4-1', title: 'Complete 3 mock interviews in Parichaya AURA with sub-2 filler words', done: false },
        { id: 'fs-4-2', title: 'Refactor resume bullet points to strict Google X-Y-Z formula', done: false },
        { id: 'fs-4-3', title: 'Achieve >85% ATS score against your dream job description', done: false }
      ],
      resources: [
        { title: 'Tech Interview Handbook', url: 'https://www.techinterviewhandbook.org' },
        { title: 'Grind 75 Questions', url: 'https://www.techinterviewhandbook.org/grind75' }
      ]
    }
  ],
  'AI / Machine Learning Engineer': [
    {
      level: 1,
      title: 'Level 1: Python Data Foundations & Mathematics',
      desc: 'NumPy vectorized math, Pandas dataframes, Linear Algebra, and Calculus fundamentals.',
      xpReward: 150,
      badge: '🐍 Python Math',
      tasks: [
        { id: 'ai-1-1', title: 'Implement matrix multiplication from scratch without external libraries', done: true },
        { id: 'ai-1-2', title: 'Perform exploratory data analysis (EDA) on a 50k row dataset', done: false }
      ],
      resources: [
        { title: 'Deep Learning Specialization (Andrew Ng)', url: 'https://www.deeplearning.ai' }
      ]
    },
    {
      level: 2,
      title: 'Level 2: Supervised & Unsupervised Machine Learning',
      desc: 'Scikit-Learn models, Ensemble Methods (RandomForest, XGBoost), Gradient Descent.',
      xpReward: 250,
      badge: '🤖 Model Builder',
      tasks: [
        { id: 'ai-2-1', title: 'Build and tune XGBoost classifier achieving >90% ROC-AUC', done: false },
        { id: 'ai-2-2', title: 'Implement K-Means clustering and evaluate silhouette score', done: false }
      ],
      resources: [
        { title: 'Scikit-Learn Documentation', url: 'https://scikit-learn.org' }
      ]
    },
    {
      level: 3,
      title: 'Level 3: Deep Learning, PyTorch & Transformers',
      desc: 'CNNs, RNNs, Transformer Attention mechanism, Fine-tuning HuggingFace models.',
      xpReward: 350,
      badge: '🧠 Neural Architect',
      tasks: [
        { id: 'ai-3-1', title: 'Fine-tune a Llama / Qwen LLM using LoRA on custom JSON dataset', done: false },
        { id: 'ai-3-2', title: 'Deploy Ollama local server API with low-latency streaming endpoints', done: false }
      ],
      resources: [
        { title: 'HuggingFace Course', url: 'https://huggingface.co/course' }
      ]
    }
  ]
};

function buildRoleRoadmap(roleName) {
  const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const target = normalize(roleName);
  const exactProfile = ROLES.find(item => {
    const name = normalize(item.name);
    return target.includes(name) || name.includes(target);
  });
  const targetTokens = new Set(target.split(' ').filter(token =>
    token.length > 3 && !['engineer', 'developer', 'specialist', 'architect'].includes(token)
  ));
  const profile = exactProfile || ROLES.find(item =>
    normalize(item.name).split(' ').some(token => targetTokens.has(token))
  );
  const slug = (profile?.id || target).replace(/[^a-z0-9]+/g, '-');
  const requiredSkills = profile?.requiredSkills || [roleName, 'Practical project delivery', 'Technical communication'];
  const preferredSkills = profile?.preferredSkills || ['Architecture and reliability', 'Testing and quality'];
  const topics = profile?.interviewTopics || ['Core technical concepts', 'System trade-offs', 'Project impact'];
  const courses = profile?.courses || [];

  const makeTasks = (items, prefix, action) => items.slice(0, 3).map((item, index) => ({
    id: `${slug}-${prefix}-${index + 1}`,
    title: action(item),
    done: false,
    rewarded: false
  }));
  const resources = items => items.slice(0, 2).map(course => ({ title: course.name, url: course.url }));

  return [
    {
      level: 1,
      title: `Level 1: ${roleName} Foundations`,
      desc: profile?.summary || `Build the core skills and technical foundations expected of a ${roleName}.`,
      xpReward: 150,
      badge: `${profile?.icon || '🧭'} Core Foundations`,
      rewarded: false,
      tasks: makeTasks(requiredSkills, 'foundation', skill => `Demonstrate working knowledge of ${skill}`),
      resources: resources(courses)
    },
    {
      level: 2,
      title: `Level 2: Applied ${roleName} Practice`,
      desc: 'Apply your core knowledge in projects, production workflows, and measurable outcomes.',
      xpReward: 200,
      badge: '🛠️ Applied Practice',
      rewarded: false,
      tasks: makeTasks(preferredSkills, 'practice', skill => `Build or improve a project using ${skill}`),
      resources: resources(courses.slice(1).length ? courses.slice(1) : courses)
    },
    {
      level: 3,
      title: `Level 3: ${roleName} Interview Readiness`,
      desc: 'Practice explaining technical decisions, trade-offs, and the impact of your work.',
      xpReward: 300,
      badge: '🎤 Interview Ready',
      rewarded: false,
      tasks: makeTasks(topics, 'interview', topic => `Prepare a concise example about ${topic}`),
      resources: resources(courses.slice(-2))
    }
  ];
}

function getRoleRoadmap(roleName) {
  return ROADMAP_DATA[roleName] || buildRoleRoadmap(roleName);
}

function matchTargetRole(value) {
  if (!value) return null;
  const normalized = value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const exact = TARGET_ROLES.find(role => {
    const candidate = role.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    return candidate.includes(normalized) || normalized.includes(candidate);
  });
  if (exact) return exact;

  const aliases = [
    [/full.?stack/, 'Full-Stack Software Engineer'],
    [/front.?end|ui.?ux/, 'Frontend UI/UX Engineer'],
    [/back.?end/, 'Backend Systems Architect'],
    [/ai|machine learning|ml engineer/, 'AI / Machine Learning Engineer'],
    [/cloud|devops/, 'Cloud & DevOps Engineer'],
    [/site reliability|sre/, 'Site Reliability Engineer (SRE)'],
    [/cyber|security/, 'Cybersecurity Specialist'],
    [/data engineer|big data/, 'Data Engineer & Big Data'],
    [/mobile|ios|android/, 'Mobile App Developer (iOS/Android)'],
    [/qa|test automation|sdet/, 'QA & Automation Engineer'],
    [/embedded/, 'Embedded Systems Engineer'],
    [/product manager/, 'Product Manager (Tech)'],
    [/product designer|ux designer/, 'Product Designer (UI/UX)'],
    [/solutions architect/, 'Solutions Architect'],
    [/technical program/, 'Technical Program Manager']
  ];
  return aliases.find(([pattern]) => pattern.test(normalized))?.[1] || null;
}

  function RoadmapContent() {
    const { user, updateUser } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const requestedRole = matchTargetRole(searchParams.get('role'));

    const [selectedRole, setSelectedRole] = useState('Full-Stack Software Engineer');
    const [activeLevel, setActiveLevel] = useState(1);
    const [quests, setQuests] = useState(ROADMAP_DATA['Full-Stack Software Engineer']);
    const [progressLoaded, setProgressLoaded] = useState(false);
    const [progressError, setProgressError] = useState('');

    const persistRoleProgress = async (role, nextQuests, nextLevel) => {
      if (!user?.email) return;
      const settings = await getSettings(user.email);
      await saveSettings(user.email, {
        roadmapRole: role,
        roadmapProgress: {
          ...(settings.roadmapProgress || {}),
          [role]: { quests: nextQuests, activeLevel: nextLevel }
        }
      });
    };

    useEffect(() => {
      if (!user?.email) return;
      let active = true;

      getSettings(user.email)
        .then(async settings => {
          if (!active) return;
          const role = requestedRole ||
            (TARGET_ROLES.includes(settings.roadmapRole) ? settings.roadmapRole : 'Full-Stack Software Engineer');
          const saved = settings.roadmapProgress?.[role];
          setSelectedRole(role);
          setQuests(saved?.quests || getRoleRoadmap(role));
          setActiveLevel(saved?.activeLevel || 1);
          if (requestedRole) await saveSettings(user.email, { roadmapRole: role });
          setProgressLoaded(true);
        })
        .catch(error => {
          console.error('Could not load roadmap progress:', error);
          if (active) {
            setProgressError('Saved roadmap progress could not be loaded.');
            setProgressLoaded(true);
          }
        });

      return () => { active = false; };
    }, [requestedRole, user?.email]);

    const handleRoleChange = async (role) => {
      setSelectedRole(role);
      setActiveLevel(1);
      try {
        const settings = user?.email ? await getSettings(user.email) : {};
        const saved = settings.roadmapProgress?.[role];
        const data = saved?.quests || getRoleRoadmap(role);
        const level = saved?.activeLevel || 1;
        setQuests(data);
        setActiveLevel(level);
        if (progressLoaded) await persistRoleProgress(role, data, level);
        setProgressError('');
      } catch (error) {
        console.error('Could not load selected roadmap:', error);
        setProgressError('The selected role could not be loaded or saved.');
      }
    };

    const handleLevelSelect = async (level) => {
      setActiveLevel(level);
      if (!progressLoaded) return;
      try {
        await persistRoleProgress(selectedRole, quests, level);
        setProgressError('');
      } catch (error) {
        console.error('Could not save active roadmap level:', error);
        setProgressError('The selected roadmap level could not be saved.');
      }
    };

    const toggleTask = async (levelIdx, taskId) => {
      const updated = quests.map(stage => ({
        ...stage,
        tasks: stage.tasks.map(task => ({ ...task }))
      }));
      const target = updated[levelIdx]?.tasks.find(task => task.id === taskId);
      if (!target) return;

      if (levelIdx > 0 && !updated[levelIdx - 1].tasks.every(task => task.done)) return;

      const taskCompleted = !target.done;
      const shouldAwardTaskXP = taskCompleted && !target.rewarded;
      target.done = taskCompleted;
      if (shouldAwardTaskXP) target.rewarded = true;

      const stage = updated[levelIdx];
      const shouldAwardStageXP = taskCompleted && stage.tasks.every(task => task.done) && !stage.rewarded;
      if (shouldAwardStageXP) stage.rewarded = true;

      setQuests(updated);
      setProgressError('');
      try {
        await persistRoleProgress(selectedRole, updated, activeLevel);
        if (user?.email && shouldAwardTaskXP) {
          const taskReward = await addXP(user.email, 40);
          if (taskReward) updateUser(taskReward);
          await logActivity(user.email, {
            type: 'roadmap',
            title: `Completed ${target.title}`,
            xp: 40
          });
        }
        if (user?.email && shouldAwardStageXP) {
          const stageReward = await addXP(user.email, stage.xpReward);
          if (stageReward) updateUser(stageReward);
          await logActivity(user.email, {
            type: 'roadmap',
            title: `Completed ${stage.title}`,
            xp: stage.xpReward
          });
        }
      } catch (error) {
        console.error('Could not save roadmap progress:', error);
        setProgressError('Your roadmap change could not be saved. Please try again.');
      }
    };

    const totalTasks = quests.reduce((acc, q) => acc + q.tasks.length, 0);
    const completedTasks = quests.reduce((acc, q) => acc + q.tasks.filter(t => t.done).length, 0);
    const percentComplete = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return (
      <AppShell>
        <div className="retro-page retro-studio text-slate-900 font-['Inter'] p-4 lg:p-8 animate-fade-in">

          {/* Top Header */}
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 border-b-[3px] border-[var(--retro-ink)] pb-6">
            <div className="flex items-start gap-4">
              <span className="retro-sticker shrink-0" aria-hidden="true">🗺️</span>
              <div>
                <div className="retro-chip mb-3">
                  <span>GAMIFIED RPG SKILL TREE</span>
                </div>
                <h1 className="retro-title uppercase text-[36px] md:text-[52px] pb-1">
                  Your Career <span className="retro-highlight retro-highlight--teal">Field Guide</span>
                </h1>
                <p className="retro-lede text-sm md:text-base mt-2 max-w-xl">
                  Choose a direction, then work through a practical, bite-sized plan.
                </p>
              </div>
            </div>

            {/* Progress Card */}
            <div className="retro-slab p-5 shrink-0 w-full md:w-80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Field guide progress</span>
                <span className="text-2xl font-black font-['Outfit'] text-[var(--retro-orange-dark)] leading-none">{percentComplete}%</span>
              </div>
              <div className="w-full bg-[#efe9d9] h-3.5 rounded-full overflow-hidden border-2 border-[#111] p-0.5 mb-2">
                <div
                  className="bg-[var(--retro-orange)] h-full rounded-full transition-all duration-300"
                  style={{ width: `${percentComplete}%` }}
                />
              </div>
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                {completedTasks} of {totalTasks} quests completed
              </div>
            </div>
          </div>

          {/* Target Job Role Picker Bar (15 Roles) */}
          <div className="max-w-7xl mx-auto mb-8">
            {progressError && <p role="status" className="mb-3 text-xs font-bold text-red-700">{progressError}</p>}
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 block mb-3">
              Choose your target role
            </label>
            <div className="flex flex-wrap gap-2.5">
              {TARGET_ROLES.map((role) => (
                <button
                  type="button"
                  suppressHydrationWarning
                  key={role}
                  onClick={() => handleRoleChange(role)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all border-2 border-[var(--retro-ink)] ${selectedRole === role
                      ? 'bg-[var(--retro-orange)] text-white retro-pop scale-[1.02]'
                      : 'bg-white text-[#173b32] hover:bg-[var(--retro-teal-soft)]'
                    }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* RPG Quest Skill Tree Layout */}
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Level Progression Tree Nodes */}
            <div className="lg:col-span-4 relative flex flex-col gap-6">
              <div className="absolute left-[30px] top-8 bottom-8 w-1 bg-[var(--retro-ink)] rounded-full" />

              {quests.map((q, index) => {
                const isLevelDone = q.tasks.every(t => t.done);
                const isActive = activeLevel === q.level;
                const isUnlocked = index === 0 || quests[index - 1].tasks.every(task => task.done);

                return (
                  <button
                    type="button"
                    suppressHydrationWarning
                    key={q.level}
                    disabled={!isUnlocked}
                    onClick={() => handleLevelSelect(q.level)}
                    className="relative flex items-start gap-4 text-left group transition-all disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <div
                      className={`relative z-10 w-16 h-16 rounded-xl border-[3px] border-[var(--retro-ink)] retro-pop flex items-center justify-center text-xl font-black transition-all ${isLevelDone
                          ? 'bg-[var(--retro-teal)] text-white scale-105'
                          : isActive
                            ? 'bg-[var(--retro-orange)] text-white scale-110'
                            : 'bg-white text-slate-700 group-hover:bg-[var(--retro-mint)]'
                        }`}
                    >
                      {isLevelDone ? '✓' : isUnlocked ? `L${q.level}` : '🔒'}
                    </div>

                    <div className="pt-2 flex-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#F95721]">
                        {q.badge}
                      </span>
                      <h3 className={`text-base font-extrabold font-['Outfit'] ${isActive ? 'text-[#F95721]' : 'text-slate-900'}`}>
                        Level {q.level} Stage
                      </h3>
                      <p className="text-xs font-semibold text-slate-500">
                        {q.tasks.filter(t => t.done).length} / {q.tasks.length} Objectives Cleared
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Level Stage Objectives & Quests */}
            <div className="lg:col-span-8">
              {quests.filter(q => q.level === activeLevel).map(stage => (
                <div key={stage.level} className="space-y-6 animate-fade-in">

                  {/* Stage Banner Card */}
                  <div className="retro-slab p-6 md:p-8">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="retro-sticker retro-sticker--sm font-mono font-black" aria-hidden="true">{stage.level}</span>
                        <span className="retro-tag retro-tag--orange">
                          {stage.badge}
                        </span>
                      </div>
                      <span className="retro-tag retro-tag--teal">
                        {stage.rewarded ? 'Stage reward claimed' : `+${stage.xpReward} XP Stage Reward`}
                      </span>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-extrabold font-['Outfit'] text-slate-900 mb-2">
                      {stage.title}
                    </h2>
                    <p className="text-xs md:text-sm font-medium text-slate-600 leading-relaxed">
                      {stage.desc}
                    </p>
                  </div>

                  {/* Quests Objectives Card */}
                  <div className="retro-slab p-6 md:p-8">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider mb-4 text-slate-900 flex items-center gap-2 font-['Outfit']">
                      <span className="retro-sticker retro-sticker--sm" aria-hidden="true">🎯</span> Active Quests & Action Objectives
                    </h3>
                    <div className="space-y-3">
                      {stage.tasks.map(task => (
                        <button
                          type="button"
                          suppressHydrationWarning
                          key={task.id}
                          onClick={() => toggleTask(quests.findIndex(quest => quest.level === stage.level), task.id)}
                          className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left font-bold text-xs transition-all ${task.done
                              ? 'bg-[var(--retro-teal-soft)] border-[var(--retro-ink)] text-[#5c7a6e] line-through'
                              : 'bg-white border-[var(--retro-ink)] hover:bg-[var(--retro-orange-soft)] text-[#173b32]'
                            }`}
                        >
                          <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 ${task.done ? 'bg-[var(--retro-teal)] border-[var(--retro-ink)] text-white' : 'bg-white border-[var(--retro-ink)]'}`}>
                            {task.done && '✓'}
                          </div>
                          <span className="flex-1">{task.title}</span>
                          {!task.done && (
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#F95721] bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
                              {task.rewarded ? 'XP claimed' : '+40 XP'}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Learning Vault Card */}
                  <div className="retro-slab p-6 md:p-8">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider mb-4 text-slate-900 flex items-center gap-2 font-['Outfit']">
                      <span className="retro-sticker retro-sticker--sm" aria-hidden="true">📚</span> Quest Learning Vault Resources
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {stage.resources.map((res, i) => (
                        <a
                          key={i}
                          href={res.url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-4 rounded-xl border-2 border-[var(--retro-ink)] bg-[#fffaf0] hover:bg-[var(--retro-mint)] transition-colors font-bold text-xs text-slate-900 flex justify-between items-center"
                        >
                          <span className="truncate pr-2">{res.title}</span>
                          <span className="text-[#F95721]">↗</span>
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Practice Hub Link */}
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => router.push('/arena')}
                      className="retro-button"
                    >
                      <span>Practice Skills in Arena</span>
                      <span>→</span>
                    </button>
                  </div>

                </div>
              ))}
            </div>

          </div>
        </div>
      </AppShell>
    );
  }

  export default function RoadmapPage() {
    return (
      <Suspense fallback={<div className="p-8 text-center font-bold">Loading Career Roadmap...</div>}>
        <RoadmapContent />
      </Suspense>
    );
  }
