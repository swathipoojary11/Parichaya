'use client';
import AppShell from '@/components/AppShell';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
// scoreATS is called via /api/jobs/analyze to avoid client-side Ollama timeouts
import { getLatestScan, getPreviousScan, getSettings, logActivity, saveATSResult, saveScan, saveSettings } from '@/lib/db';
import { getRoadmapById } from '@/lib/roadmaps';

const TARGET_ROLES_LOADOUT = [
  { id: 'FE', name: 'Frontend Developer', demand: '96 DEMAND', color: 'bg-orange-500 text-white' },
  { id: 'BE', name: 'Backend Developer', demand: '92 DEMAND', color: 'bg-zinc-800 text-white' },
  { id: 'DS', name: 'Data Scientist', demand: '89 DEMAND', color: 'bg-purple-600 text-white' },
  { id: 'PM', name: 'Product Manager', demand: '85 DEMAND', color: 'bg-red-500 text-white' },
  { id: 'UX', name: 'UX Designer', demand: '83 DEMAND', color: 'bg-emerald-600 text-white' },
  { id: 'DO', name: 'DevOps Engineer', demand: '93 DEMAND', color: 'bg-amber-600 text-white' },
  { id: 'SEC', name: 'Cybersecurity Analyst', demand: '94 DEMAND', color: 'bg-zinc-900 text-white' },
  { id: 'MKT', name: 'Marketing Manager', demand: '83 DEMAND', color: 'bg-pink-600 text-white' }
];

const SENIORITY_LEVELS = ['Intern', 'Junior', 'Mid', 'Senior', 'Lead'];

const WEAK_RESUME_SAMPLE = `John Doe - Junior Developer
Summary: Passionate coder looking for developer jobs.
Experience:
- Worked on frontend UI tasks.
- Fixed some database bugs in web app.
- Created simple API endpoints using Express.
Skills: HTML, CSS, JavaScript.`;

const PRO_RESUME_SAMPLE = `Ashith Cherian - Senior Full-Stack Engineer
Summary: Results-driven Software Engineer specializing in scalable full-stack web applications and AI integration.
Experience:
- Architected 14 high-throughput microservices using React and Node.js, accelerating API latency by 45% during peak traffic.
- Streamlined database query execution by implementing Redis multi-tier caching, cutting server costs by $18,000 annually.
- Containerized deployment pipelines with Docker and GitHub Actions across 50+ production releases with zero downtime.
Skills: JavaScript, React, Node.js, Python, SQL, Docker, Redis, Tailwind CSS, System Architecture.`;

function resumeProfileToText(profile) {
  const skills = Object.values(profile.technicalSkills || {}).flat().filter(Boolean);
  const experience = (profile.experience || []).map(item =>
    `${item.role || ''} ${item.company || ''} ${item.duration || ''}\n${(item.bullets || []).map(bullet => `- ${bullet}`).join('\n')}`
  );
  const projects = (profile.projects || []).map(item =>
    `${item.name || ''} (${item.techStack || ''})\n${(item.bullets || []).map(bullet => `- ${bullet}`).join('\n')}`
  );
  const education = (profile.education || []).map(item =>
    `${item.degree || ''}, ${item.institution || ''} ${item.expectedDate || ''}`
  );

  return [
    profile.name,
    profile.role,
    profile.location,
    profile.email,
    profile.linkedin,
    profile.github,
    profile.summary,
    ...experience,
    ...projects,
    ...education,
    skills.length ? `Skills: ${skills.join(', ')}` : '',
    (profile.achievements || []).join('\n')
  ].filter(Boolean).join('\n\n');
}

export default function ATSAuditorPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [selectedRole, setSelectedRole] = useState(TARGET_ROLES_LOADOUT[0]);
  const [seniority, setSeniority] = useState('Junior');
  const [expYears, setExpYears] = useState(2);
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('We are seeking an engineer to build high-performance web systems, optimize database queries, implement modern caching, and deliver scalable code.');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const [result, setResult] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [previousScore, setPreviousScore] = useState(null);
  const [scanVersion, setScanVersion] = useState(null);
  const [jdList, setJdList] = useState([{ label: 'JD 1', text: 'We are seeking an engineer to build high-performance web systems, optimize database queries, implement modern caching, and deliver scalable code.' }]);
  const [jdResults, setJdResults] = useState([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!user?.email) return;
    (async () => {
      try {
        const [latest, settings] = await Promise.all([
          getLatestScan(user.email),
          getSettings(user.email)
        ]);
        if (latest) setPreviousScore(latest.score);
        const preferredRole = settings.counselorResume?.role || settings.lastATSRole;
        if (settings.counselorResume) {
          setResumeText(current => current.trim() ? current : resumeProfileToText(settings.counselorResume));
        }
        const roleName = preferredRole?.toLowerCase();
        const matchingRole = TARGET_ROLES_LOADOUT.find(role =>
          roleName && (role.name.toLowerCase().includes(roleName) || roleName.includes(role.name.toLowerCase()))
        );
        if (matchingRole) setSelectedRole(matchingRole);
      } catch (error) {
        console.error('Could not load previous ATS data:', error);
      }
    })();
  }, [user?.email]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setErrorMsg('Please upload a valid PDF file.');
      return;
    }

    setIsParsingPdf(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/parse-pdf', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to parse PDF');
      
      setResumeText(data.text);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to parse PDF file. Ensure the file is a text-based PDF.');
    } finally {
      setIsParsingPdf(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim()) {
      setErrorMsg('Please paste your resume text or upload a PDF first.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      if (user?.email) {
        try {
          await saveSettings(user.email, { lastATSRole: selectedRole.name });
        } catch (settingsError) {
          console.error('Could not remember the ATS role:', settingsError);
        }
      }
      const results = [];
      for (const jd of jdList) {
        const jdText = (jd.text || '').trim();
        if (!jdText) continue;
        const analyzeRes = await fetch('/api/jobs/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jobTitle: `${seniority} ${selectedRole.name}`,
            rawJobDescription: jdText,
            resumeText,
          }),
        });
        if (!analyzeRes.ok) throw new Error(`ATS API error ${analyzeRes.status}`);
        const analyzeData = await analyzeRes.json();
        const aiResult = {
          overallScore: analyzeData.overallScore,
          skillMatchScore: analyzeData.breakdown?.requiredSkills,
          xyzScore: analyzeData.breakdown?.projects,
          actionVerbScore: analyzeData.breakdown?.keywords,
          structureScore: analyzeData.breakdown?.roleAlignment,
          matchedSkills: analyzeData.matchedSkills,
          missingSkills: analyzeData.missingSkills,
          missingPointers: analyzeData.recommendations,
          suggestions: analyzeData.recommendations,
        };

        const parsedMissingPointers = aiResult?.missingPointers && aiResult.missingPointers.length > 0
          ? aiResult.missingPointers
          : [
              `Quantified impact metrics (e.g. latency cut by X%, revenue boosted by Y%) for ${selectedRole.name}`,
              'Explicit deployment tool mentions (Docker, CI/CD, Cloud providers)',
              'Strict Google X-Y-Z formula formatting: Accomplished [X], measured by [Y], by doing [Z]'
            ];

        const parsedSuggestions = aiResult?.suggestions && aiResult.suggestions.length > 0
          ? aiResult.suggestions
          : [
              {
                original: 'Worked on general developer tasks and bug fixes.',
                rewrite: `Architected scalable features for ${selectedRole.name}, reducing response latency by 40% using optimized query caching.`
              }
            ];

        const finalResult = {
          ...aiResult,
          jdLabel: jd.label,
          overallScore: aiResult?.overallScore ?? 68,
          skillMatchScore: aiResult?.skillMatchScore ?? 62,
          xyzScore: aiResult?.xyzScore ?? 52,
          actionVerbScore: aiResult?.actionVerbScore ?? 70,
          structureScore: aiResult?.structureScore ?? 85,
          missingPointers: parsedMissingPointers,
          suggestions: parsedSuggestions
        };
        results.push(finalResult);

        if (user?.email && jd.label === 'JD 1') {
          try {
            await saveATSResult(user.email, {
              score: finalResult.overallScore,
              role: `${seniority} ${selectedRole.name}`,
              skillMatchScore: finalResult.skillMatchScore,
              xyzScore: finalResult.xyzScore,
              actionVerbScore: finalResult.actionVerbScore,
              structureScore: finalResult.structureScore
            });
            const scan = await saveScan(user.email, {
              score: finalResult.overallScore,
              jdText,
              resumeName: 'pasted',
              breakdown: { skillMatch: finalResult.skillMatchScore, xyz: finalResult.xyzScore, actionVerb: finalResult.actionVerbScore, structure: finalResult.structureScore },
              keywords: { matched: finalResult.matchedSkills || [], missing: finalResult.missingSkills || [] }
            });
            setScanVersion(scan.version);
            const prev = await getPreviousScan(user.email, scan.timestamp);
            if (prev) setPreviousScore(prev.score);
            await logActivity(user.email, {
              type: 'scan',
              title: `ATS scan for ${selectedRole.name}`,
              score: finalResult.overallScore,
              xp: 0
            });
          } catch (dbErr) {
            console.warn('Could not store ATS result:', dbErr);
          }
        }

        if (finalResult.roadmapRoleId && jd.label === 'JD 1') {
          const selectedRoadmap = getRoadmapById(finalResult.roadmapRoleId);
          setRoadmap(selectedRoadmap);
        }
      }

      setJdResults(results);
      if (results.length) setResult(results[0]);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to audit resume. Make sure Ollama local server is running.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <AppShell>
      <div className="retro-page retro-studio text-slate-900 font-['Inter'] p-4 lg:p-8 animate-fade-in">

        {/* Breadcrumb */}
        <div className="max-w-7xl mx-auto mb-4 flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
          <a href="/counselor" className="hover:underline" style={{ color: 'var(--retro-teal-dark)' }}>Counselor</a>
          <span>→</span>
          <span>ATS Scan</span>
        </div>

        {/* Modern SaaS Hero Header */}
        <div className="max-w-7xl mx-auto mb-8 pt-2">
          <div className="retro-chip retro-chip--orange mb-4">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F95721] animate-pulse" />
            <span>NEW • Real-time ATS Engine v3.0</span>
          </div>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-[3px] border-[#111] pb-6">
            <div className="flex items-start gap-4">
              <span className="retro-sticker shrink-0" aria-hidden="true">📄</span>
              <div>
                <h1 className="retro-title uppercase text-[36px] md:text-[52px] pb-1">
                  Resume Studio &amp; <span className="retro-highlight">ATS Audit</span>
                </h1>
                <p className="retro-lede text-sm md:text-base mt-2 max-w-xl">
                  Bring a resume and job description. Leave with a clearer, evidence-based next revision.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Loadout & Battle Report Split Interface */}
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT PANEL: LOADOUT */}
          <div className="lg:col-span-5 retro-slab p-6 md:p-8 space-y-6">
            
            <div className="flex items-center justify-between border-b-[3px] border-[var(--retro-ink)] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="retro-sticker retro-sticker--sm" aria-hidden="true">✦</span>
                <h2 className="text-2xl font-black font-['Outfit'] text-slate-900">Your brief</h2>
              </div>
              <span className="retro-tag retro-tag--orange">
                Step 1 / 2
              </span>
            </div>

            {/* Target Role Selector Grid */}
            <div>
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 block mb-3">
                📍 Target Role
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {TARGET_ROLES_LOADOUT.map((r) => {
                  const isSelected = selectedRole.id === r.id;
                  return (
                    <button
                      type="button"
                      suppressHydrationWarning
                      key={r.id}
                      onClick={() => setSelectedRole(r)}
                      className={`p-3 rounded-xl border-2 text-left transition-all flex items-start gap-2.5 ${
                        isSelected
                          ? 'bg-[var(--retro-orange)] text-white border-[var(--retro-ink)] retro-pop scale-[1.02]'
                          : 'bg-white border-[var(--retro-ink)] text-slate-800 hover:bg-[var(--retro-mint)]'
                      }`}
                    >
                      <span className={`w-7 h-7 rounded-xl font-bold text-[10px] flex items-center justify-center shrink-0 ${isSelected ? 'bg-white/20 text-white' : r.color}`}>
                        {r.id}
                      </span>
                      <div className="min-w-0">
                        <div className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-slate-900'}`}>{r.name}</div>
                        <div className={`text-[9px] font-bold ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>{r.demand}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Seniority & Experience Slider */}
            <div className="space-y-4 pt-2">
              <div>
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 block mb-2">
                  Seniority
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SENIORITY_LEVELS.map(lvl => (
                    <button
                      type="button"
                      suppressHydrationWarning
                      key={lvl}
                      onClick={() => setSeniority(lvl)}
                      className={`px-4 py-1.5 rounded-full border-2 text-xs font-bold transition-all ${
                        seniority === lvl
                          ? 'bg-[var(--retro-orange)] text-white border-[var(--retro-ink)]'
                          : 'bg-white border-[var(--retro-ink)] hover:bg-[var(--retro-mint)] text-slate-700'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs font-bold text-slate-700 mb-1.5">
                  <span>EXP:</span>
                  <span className="text-[#F95721] font-extrabold">{expYears} YRS</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="12" 
                  value={expYears} 
                  onChange={(e) => setExpYears(parseInt(e.target.value))}
                  className="w-full accent-[#F95721] cursor-pointer"
                />
              </div>
            </div>

            {/* Resume Payload & Upload */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 block">
                  Resume text
                </label>
                
                <input 
                  type="file" 
                  accept="application/pdf" 
                  className="hidden" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                />

                {scanVersion && (
                  <span className="retro-tag retro-tag--teal text-[9px]">v{scanVersion}</span>
                )}
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isParsingPdf}
                  className="retro-tag retro-tag--orange cursor-pointer"
                >
                  <span>{isParsingPdf ? 'Extracting PDF...' : 'Upload PDF File ↗'}</span>
                </button>
              </div>

              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste plain text resume content here or upload a PDF above..."
                className="w-full h-36 p-3.5 rounded-2xl border border-dashed border-orange-200/80 text-xs font-medium text-slate-900 bg-orange-50/20 focus:bg-white focus:outline-none focus:border-[#F95721] transition-colors resize-y"
              />

              {/* Sample Resume Buttons */}
              <div className="flex gap-2">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setResumeText(WEAK_RESUME_SAMPLE)}
                  className="flex-1 py-2.5 px-3 rounded-full border-2 border-[var(--retro-ink)] bg-white text-xs font-bold text-slate-800 hover:bg-[var(--retro-mint)] flex items-center justify-center gap-1.5"
                >
                  <span>🎲 Try weak resume</span>
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setResumeText(PRO_RESUME_SAMPLE)}
                  className="flex-1 py-2.5 px-3 rounded-full border-2 border-[var(--retro-ink)] bg-[var(--retro-orange-soft)] text-xs font-bold text-[var(--retro-orange-dark)] hover:bg-[#ffe0c0] flex items-center justify-center gap-1.5"
                >
                  <span>🚀 Try pro resume</span>
                </button>
              </div>
            </div>

            {/* Job Descriptions (multi-JD) */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 block">
                  Job Descriptions ({jdList.length})
                </label>
                <button
                  type="button"
                  onClick={() => setJdList(prev => [...prev, { label: `JD ${prev.length + 1}`, text: '' }])}
                  className="retro-tag retro-tag--orange cursor-pointer"
                >
                  + Add another JD
                </button>
              </div>
              {jdList.map((jd, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-600">{jd.label}</span>
                    {jdList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setJdList(prev => prev.filter((_, i) => i !== idx))}
                        className="text-[10px] font-bold text-rose-500"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <textarea
                    value={jd.text}
                    onChange={(e) => setJdList(prev => prev.map((j, i) => i === idx ? { ...j, text: e.target.value } : j))}
                    placeholder="Paste job description..."
                    className="w-full h-24 p-3 rounded-xl border border-dashed border-orange-200/80 text-xs font-medium text-slate-900 bg-orange-50/20 focus:bg-white focus:outline-none focus:border-[#F95721] transition-colors resize-y"
                  />
                </div>
              ))}
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold text-center">
                ⚠️ {errorMsg}
              </div>
            )}

            <button
              type="button"
              suppressHydrationWarning
              onClick={handleAnalyze}
              disabled={isAnalyzing || !resumeText.trim()}
              className="retro-button w-full"
            >
              <span>Run resume review</span>
            </button>

          </div>

          {/* RIGHT PANEL: BATTLE REPORT */}
          <div className="lg:col-span-7 retro-slab overflow-hidden relative">
            
            {/* Dark Battle Header */}
            <div className="bg-[var(--retro-ink)] text-white p-4 px-6 border-b-[4px] border-[var(--retro-ink)] flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-slate-200">
                <span className="text-[#F95721]">&gt;_</span> {result ? `ATS Scan — ${selectedRole.name}` : 'BATTLE REPORT'}
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[var(--retro-orange)] border-2 border-white/40 text-white font-bold text-[10px] uppercase">
                  {selectedRole.name}
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 font-bold text-[10px] uppercase">
                  {seniority} • {expYears} YRS
                </span>
              </div>
            </div>

            {/* Results Content */}
            <div className="p-6 md:p-8 relative">
              {result && (
                <div className="absolute top-4 right-6 z-10 hidden sm:flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 text-xs font-extrabold">
                  <span>✓</span>
                  <span>SCAN COMPLETE{scanVersion && result.jdLabel === 'JD 1' ? ` · v${scanVersion}` : ''}</span>
                </div>
              )}

              {result ? (
                <div className="space-y-8 animate-fade-in">
                  {jdResults.length > 1 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {jdResults.map(item => (
                        <button
                          key={item.jdLabel}
                          type="button"
                          onClick={() => setResult(item)}
                          aria-pressed={result.jdLabel === item.jdLabel}
                          className={`flex items-center justify-between gap-3 rounded-xl border-2 px-3 py-2 text-left text-xs font-black transition-colors ${
                            result.jdLabel === item.jdLabel
                              ? 'border-[var(--retro-ink)] bg-[var(--retro-teal-soft)]'
                              : 'border-[var(--retro-ink)] bg-white hover:bg-[var(--retro-orange-soft)]'
                          }`}
                        >
                          <span className="truncate">{item.jdLabel}</span>
                          <span>{item.overallScore}%</span>
                        </button>
                      ))}
                    </div>
                  )}
                  
                  {/* Score Meter Box matching Screenshot 2 */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-6 rounded-xl bg-[var(--retro-mint)] border-[3px] border-[var(--retro-ink)]">
                    <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        {previousScore != null && (
                          <circle
                            cx="18" cy="18" r="14"
                            fill="none"
                            stroke="#9ca3af"
                            strokeWidth="2"
                            strokeDasharray="3 2"
                            opacity="0.7"
                          />
                        )}
                        <path
                          className="text-slate-100"
                          strokeWidth="3.5"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                          className="text-[#F95721] transition-all duration-1000"
                          strokeDasharray={`${result.overallScore}, 100`}
                          strokeWidth="3.8"
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      <div className="absolute flex flex-col items-center">
                        <span className="text-4xl font-black font-['Outfit'] text-slate-900">{result.overallScore}</span>
                        <span className="text-[10px] font-extrabold uppercase text-slate-400">Score</span>
                      </div>
                    </div>

                    <div className="flex-1 text-center sm:text-left space-y-2">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-600 font-extrabold text-[10px] uppercase">
                        <span>⚠️ THREAT: {result.overallScore >= 80 ? 'LOW' : result.overallScore >= 60 ? 'MODERATE' : 'HIGH'}</span>
                      </div>
                      <h3 className="text-2xl font-extrabold font-['Outfit'] text-slate-900">
                        {result.overallScore >= 80 ? 'You are beating the ATS!' : 'ATS Bot is winning...'}
                      </h3>
                      <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                        {result.overallScore >= 80
                          ? 'Your resume presents high structural alignment and strong metric density.'
                          : 'Critical gaps detected in your resume bullet points and tech keywords.'}
                      </p>

                      {/* Bar Gauges matching reference screenshot 2 */}
                      <div className="space-y-2 pt-2">
                        <div>
                          <div className="flex justify-between text-[11px] font-extrabold text-slate-700 mb-1">
                            <span>ATS Filter</span>
                            <span>{100 - result.overallScore}%</span>
                          </div>
                          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-[#F95721] to-amber-500 rounded-full transition-all duration-700" style={{ width: `${100 - result.overallScore}%` }} />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-[11px] font-extrabold text-slate-700 mb-1">
                            <span>Your Power</span>
                            <span>{result.overallScore}%</span>
                          </div>
                          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full transition-all duration-700" style={{ width: `${result.overallScore}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3 Metric Boxes matching reference screenshot 2 */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-4 rounded-xl bg-white border-2 border-[var(--retro-ink)] text-center">
                      <div className="text-sm font-extrabold text-rose-600 flex items-center justify-center gap-1">
                        <span>🧩</span> X-Y-Z {result.xyzScore}%
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-white border-2 border-[var(--retro-ink)] text-center">
                      <div className="text-sm font-extrabold text-amber-600 flex items-center justify-center gap-1">
                        <span>🔥</span> {result.missingSkills?.length ?? 0} MISSING
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-white border-2 border-[var(--retro-ink)] text-center">
                      <div className="text-sm font-extrabold text-slate-700 flex items-center justify-center gap-1">
                        <span>📄</span> STRUCTURE {result.structureScore}%
                      </div>
                    </div>
                  </div>

                  {/* Key Pointers Needed */}
                  <div className="p-5 rounded-xl bg-[var(--retro-orange-soft)] border-[3px] border-[var(--retro-ink)]">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-800 mb-2 flex items-center gap-1.5">
                      <span>📌</span> Key Requirements to Include for {selectedRole.name}:
                    </h4>
                    <ul className="list-disc list-inside space-y-1.5 text-xs font-semibold text-slate-800">
                      {result.missingPointers.map((ptr, idx) => (
                        <li key={idx}>{ptr}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Keyword Threats — FOUND vs MISSING */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-2 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        Found Keywords
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {(result.matchedSkills || []).slice(0, 12).map((m, i) => (
                          <span key={i} className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border-2 border-emerald-300 text-xs font-bold">
                            ✓ {m}
                          </span>
                        ))}
                        {(result.matchedSkills || []).length > 12 && (
                          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border-2 border-emerald-300 text-xs font-bold">
                            +{(result.matchedSkills || []).length - 12} more
                          </span>
                        )}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-700 mb-2 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                        Missing Keyword Threats
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {(result.missingSkills || []).slice(0, 12).map((m, i) => (
                          <span key={i} className="px-3.5 py-1.5 rounded-full bg-[#ffe1d6] text-[#a83a1c] border-2 border-[var(--retro-ink)] text-xs font-bold">
                            {m}
                          </span>
                        ))}
                        {(result.missingSkills || []).length > 12 && (
                          <span className="px-3.5 py-1.5 rounded-full bg-[#ffe1d6] text-[#a83a1c] border-2 border-[var(--retro-ink)] text-xs font-bold">
                            +{(result.missingSkills || []).length - 12} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* X-Y-Z Rewrites */}
                  {result.suggestions && result.suggestions.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                        <span>🛠️</span> Google X-Y-Z Bullet Point Rewrites
                      </h4>
                      <div className="space-y-3">
                        {result.suggestions.map((s, i) => (
                          <div key={i} className="p-4 rounded-xl bg-[#fffaf0] border-2 border-[var(--retro-ink)] space-y-2">
                            <div>
                              <span className="text-[9px] font-bold text-rose-500 uppercase block">Original:</span>
                              <p className="text-xs font-medium text-slate-600 italic">&quot;{s.original}&quot;</p>
                            </div>
                            <div>
                              <span className="text-[9px] font-bold text-emerald-600 uppercase block">High-Impact Rewrite:</span>
                              <p className="text-xs font-bold text-slate-900">&quot;{s.rewrite}&quot;</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Skill Bridge Roadmap */}
                  {roadmap && (
                    <div className="p-6 rounded-xl bg-[var(--retro-ink)] text-white space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                          <span>🗺️</span> 4-Week Skill Bridge Roadmap
                        </h4>
                        <span className="px-3 py-1 rounded-full bg-slate-800 text-xs font-bold text-slate-300">
                          {roadmap.title}
                        </span>
                      </div>
                      <div className="space-y-3">
                        {roadmap.weeks.slice(0, 3).map((week) => (
                          <div key={week.week} className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
                            <div className="text-xs font-bold text-amber-400 uppercase mb-1">Week {week.week}: {week.focus}</div>
                            <ul className="list-disc list-inside space-y-1 text-xs text-slate-300">
                              {week.tasks.slice(0, 2).map((t, idx) => <li key={idx}>{t}</li>)}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              ) : (
                /* Awaiting State matching exact Screenshot 1 */
                <div className="py-20 flex flex-col items-center justify-center text-center space-y-5">
                  <div className="relative w-28 h-28 rounded-full border-[4px] border-[var(--retro-ink)] retro-pop flex items-center justify-center bg-[var(--retro-orange-soft)]">
                    <span className="text-4xl">👻</span>
                    <span className="absolute -top-1 -right-1 w-7 h-7 bg-[#F95721] text-white rounded-full flex items-center justify-center font-bold text-xs shadow-md">
                      ?
                    </span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl md:text-3xl font-black font-['Outfit'] text-slate-900">Awaiting challenger...</h3>
                    <p className="text-xs md:text-sm font-medium text-slate-600 max-w-md mx-auto leading-relaxed">
                      Your threat dashboard will appear here. Load a sample or paste your resume and hit Initiate Threat Scan.
                    </p>
                  </div>
                  <div className="flex gap-3 pt-3">
                    <button
                      onClick={() => setResumeText(WEAK_RESUME_SAMPLE)}
                      className="px-5 py-2.5 rounded-full border-2 border-[var(--retro-ink)] bg-white hover:bg-[var(--retro-mint)] text-slate-800 text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <span>🎲 Try weak resume</span>
                    </button>
                    <button
                      onClick={() => setResumeText(PRO_RESUME_SAMPLE)}
                      className="px-5 py-2.5 rounded-full bg-[var(--retro-orange)] border-2 border-[var(--retro-ink)] retro-pop text-white text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <span>🚀 Try pro resume</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </AppShell>
  );
}
