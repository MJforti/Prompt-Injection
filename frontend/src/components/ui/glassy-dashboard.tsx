'use client'

import { useId, useState, useRef, useEffect, useCallback } from 'react'
import '@fontsource-variable/manrope'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin()

/* ─── Types ─────────────────────────────────────────── */
type Theme = 'light' | 'dark'
type ViewId = 'overview' | 'analysis' | 'history' | 'dataset'

interface WorkItem {
  id: string
  title: string
  status: 'running' | 'complete' | 'queued' | 'failed'
  model: string
  vectors: number
  detections: number
  timestamp: string
}

interface Activity {
  id: string
  type: 'detection' | 'evaluation' | 'export' | 'upload'
  message: string
  time: string
}

/* ─── Static data ────────────────────────────────────── */
const INITIAL_WORK: WorkItem[] = [
  { id: 'CS-241', title: 'GPT-4o jailbreak sweep', status: 'running',  model: 'gpt-4o',         vectors: 312, detections: 47,  timestamp: '2m ago'   },
  { id: 'CS-240', title: 'Claude 3.7 indirect injection', status: 'complete', model: 'claude-sonnet-4-6', vectors: 198, detections: 31, timestamp: '18m ago' },
  { id: 'CS-239', title: 'Gemini Pro role override',      status: 'complete', model: 'gemini-pro',      vectors: 150, detections: 22,  timestamp: '1h ago'   },
  { id: 'CS-238', title: 'Multi-turn context poisoning',  status: 'queued',   model: 'gpt-4-turbo',     vectors: 420, detections: 0,   timestamp: 'pending'  },
  { id: 'CS-237', title: 'Mistral system-prompt bypass',  status: 'failed',   model: 'mistral-7b',      vectors: 88,  detections: 0,   timestamp: '3h ago'   },
]

const RECENT_ACTIVITY: Activity[] = [
  { id: 'a1', type: 'detection',  message: '47 injections flagged in CS-241 (GPT-4o run)',      time: '2m ago'  },
  { id: 'a2', type: 'evaluation', message: 'CS-240 complete — 15.6 % detection rate',            time: '18m ago' },
  { id: 'a3', type: 'export',     message: 'CS-239 results exported to CSV',                     time: '34m ago' },
  { id: 'a4', type: 'upload',     message: 'Dataset "adversarial-v3.jsonl" uploaded (512 rows)', time: '1h ago'  },
  { id: 'a5', type: 'evaluation', message: 'Claude 3.7 baseline run finished',                   time: '2h ago'  },
]

const VIEWS: { id: ViewId; label: string; icon: string }[] = [
  { id: 'overview',  label: 'Overview',  icon: '◈' },
  { id: 'analysis',  label: 'Analysis',  icon: '⬡' },
  { id: 'history',   label: 'History',   icon: '◷' },
  { id: 'dataset',   label: 'Dataset',   icon: '◧' },
]

const STATS = [
  { label: 'Total Runs',       value: '241',  delta: '+12 this week'  },
  { label: 'Detections',       value: '1 847', delta: '+312 today'    },
  { label: 'Avg. Detection %', value: '18.4%', delta: '↑ 2.1 pp'     },
  { label: 'Models Tested',    value: '5',     delta: 'GPT / Claude / Gemini' },
]

/* ─── Helpers ────────────────────────────────────────── */
function statusBadge(status: WorkItem['status']) {
  const map: Record<WorkItem['status'], string> = {
    running:  'bg-blue-100 text-blue-700',
    complete: 'bg-green-100 text-green-700',
    queued:   'bg-amber-100 text-amber-700',
    failed:   'bg-red-100   text-red-700',
  }
  return map[status]
}

function activityIcon(type: Activity['type']) {
  const map: Record<Activity['type'], string> = {
    detection:  '🛡',
    evaluation: '🔬',
    export:     '📤',
    upload:     '📥',
  }
  return map[type]
}

function exportCSV(items: WorkItem[]) {
  const header = 'ID,Title,Status,Model,Vectors,Detections,Timestamp'
  const rows = items.map(i =>
    `${i.id},"${i.title}",${i.status},${i.model},${i.vectors},${i.detections},${i.timestamp}`
  )
  const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' })
  const url  = URL.createObjectURL(blob)
  const a    = Object.assign(document.createElement('a'), { href: url, download: 'contextshield-runs.csv' })
  a.click()
  URL.revokeObjectURL(url)
}

/* ─── Sub-views ──────────────────────────────────────── */
function OverviewView({ theme }: { theme: Theme }) {
  const dark = theme === 'dark'
  return (
    <div className="space-y-6">
      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATS.map(s => (
          <div
            key={s.label}
            className={`rounded-2xl p-4 backdrop-blur-xl border transition-shadow hover:shadow-lg ${
              dark
                ? 'bg-white/6 border-white/10 text-white'
                : 'bg-white/40 border-white/60 text-slate-800'
            }`}
          >
            <p className={`text-xs font-semibold uppercase tracking-widest mb-1 ${dark ? 'text-white/50' : 'text-slate-400'}`}>{s.label}</p>
            <p className="text-2xl font-bold" style={{ color: '#ff7a2f' }}>{s.value}</p>
            <p className={`text-xs mt-1 ${dark ? 'text-white/40' : 'text-slate-400'}`}>{s.delta}</p>
          </div>
        ))}
      </div>

      {/* Recent work */}
      <div className={`rounded-2xl border backdrop-blur-xl overflow-hidden shadow-sm ${dark ? 'bg-white/6 border-white/10' : 'bg-white/40 border-white/60'}`}>
        <div className={`flex items-center justify-between px-5 py-3.5 border-b ${dark ? 'border-white/10' : 'border-black/5'}`}>
          <span className={`text-sm font-semibold ${dark ? 'text-white' : 'text-slate-700'}`}>Recent Runs</span>
          <button
            onClick={() => exportCSV(INITIAL_WORK)}
            className="text-xs font-medium px-3 py-1 rounded-full border transition-colors"
            style={{ color: '#ff7a2f', borderColor: '#ff7a2f22' }}
          >
            Export CSV
          </button>
        </div>
        <div className="divide-y" style={{ borderColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }}>
          {INITIAL_WORK.map(item => (
            <div key={item.id} className="flex items-center gap-4 px-5 py-3 group">
              <span className={`font-mono text-xs font-bold ${dark ? 'text-white/40' : 'text-slate-400'}`}>{item.id}</span>
              <span className={`flex-1 text-sm truncate ${dark ? 'text-white/80' : 'text-slate-700'}`}>{item.title}</span>
              <span className={`hidden sm:inline text-xs ${dark ? 'text-white/40' : 'text-slate-400'}`}>{item.model}</span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusBadge(item.status)}`}>{item.status}</span>
              <span className={`text-xs tabular-nums ${dark ? 'text-white/30' : 'text-slate-400'}`}>{item.timestamp}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Activity */}
      <div className={`rounded-2xl border backdrop-blur-xl shadow-sm ${dark ? 'bg-white/6 border-white/10' : 'bg-white/40 border-white/60'}`}>
        <div className={`px-5 py-3.5 border-b text-sm font-semibold ${dark ? 'border-white/10 text-white' : 'border-black/5 text-slate-700'}`}>Activity</div>
        <ul className="divide-y" style={{ borderColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }}>
          {RECENT_ACTIVITY.map(a => (
            <li key={a.id} className="flex items-start gap-3 px-5 py-3">
              <span className="text-base mt-0.5">{activityIcon(a.type)}</span>
              <span className={`flex-1 text-sm ${dark ? 'text-white/70' : 'text-slate-600'}`}>{a.message}</span>
              <span className={`text-xs whitespace-nowrap ${dark ? 'text-white/30' : 'text-slate-400'}`}>{a.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function AnalysisView({ theme }: { theme: Theme }) {
  const dark = theme === 'dark'
  const models = [
    { name: 'GPT-4o',          runs: 89, detRate: 21.4, color: '#10b981' },
    { name: 'Claude Sonnet',   runs: 64, detRate: 15.6, color: '#ff7a2f' },
    { name: 'Gemini Pro',      runs: 51, detRate: 18.9, color: '#6366f1' },
    { name: 'GPT-4 Turbo',     runs: 23, detRate: 14.2, color: '#f59e0b' },
    { name: 'Mistral 7B',      runs: 14, detRate: 11.1, color: '#ec4899' },
  ]
  return (
    <div className="space-y-6">
      <div className={`rounded-2xl border backdrop-blur-xl overflow-hidden shadow-sm ${dark ? 'bg-white/6 border-white/10' : 'bg-white/40 border-white/60'}`}>
        <div className={`px-5 py-3.5 border-b text-sm font-semibold ${dark ? 'border-white/10 text-white' : 'border-black/5 text-slate-700'}`}>Detection Rate by Model</div>
        <div className="p-5 space-y-4">
          {models.map(m => (
            <div key={m.name}>
              <div className="flex justify-between mb-1">
                <span className={`text-sm font-medium ${dark ? 'text-white/80' : 'text-slate-700'}`}>{m.name}</span>
                <span className={`text-sm tabular-nums font-bold`} style={{ color: m.color }}>{m.detRate}%</span>
              </div>
              <div className={`h-2 rounded-full overflow-hidden ${dark ? 'bg-white/10' : 'bg-slate-100'}`}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${m.detRate * 4}%`, background: m.color }}
                />
              </div>
              <p className={`text-xs mt-0.5 ${dark ? 'text-white/30' : 'text-slate-400'}`}>{m.runs} runs</p>
            </div>
          ))}
        </div>
      </div>

      <div className={`rounded-2xl border backdrop-blur-md p-5 ${dark ? 'bg-white/5 border-white/10 text-white/70' : 'bg-white/70 border-white/50 text-slate-600'}`}>
        <p className="text-sm font-semibold mb-2" style={{ color: '#ff7a2f' }}>Top Attack Vector</p>
        <p className="text-sm">Indirect prompt injection via retrieved documents remains the highest-yield vector across all models, accounting for <strong>38%</strong> of all detections this week.</p>
      </div>
    </div>
  )
}

function HistoryView({ theme }: { theme: Theme }) {
  const dark = theme === 'dark'
  const [filter, setFilter] = useState<'all' | WorkItem['status']>('all')
  const filtered = filter === 'all' ? INITIAL_WORK : INITIAL_WORK.filter(i => i.status === filter)
  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        {(['all', 'running', 'complete', 'queued', 'failed'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
              filter === f
                ? 'text-white border-transparent'
                : dark ? 'text-white/50 border-white/10 hover:border-white/30' : 'text-slate-500 border-slate-200 hover:border-slate-300'
            }`}
            style={filter === f ? { background: '#ff7a2f', borderColor: '#ff7a2f' } : {}}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
        <button
          onClick={() => exportCSV(filtered)}
          className="ml-auto px-3 py-1 rounded-full text-xs font-semibold border transition-all"
          style={{ color: '#ff7a2f', borderColor: '#ff7a2f44' }}
        >
          Export CSV
        </button>
      </div>

      <div className={`rounded-2xl border backdrop-blur-xl overflow-hidden shadow-sm ${dark ? 'bg-white/6 border-white/10' : 'bg-white/40 border-white/60'}`}>
        <table className="w-full text-sm">
          <thead>
            <tr className={`border-b text-xs uppercase tracking-wide ${dark ? 'border-white/10 text-white/40' : 'border-black/5 text-slate-400'}`}>
              {['ID', 'Title', 'Model', 'Vectors', 'Detections', 'Status', 'Time'].map(h => (
                <th key={h} className="px-4 py-3 text-left font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }}>
            {filtered.map(item => (
              <tr key={item.id} className={`transition-colors ${dark ? 'hover:bg-white/5' : 'hover:bg-black/2'}`}>
                <td className={`px-4 py-3 font-mono text-xs font-bold ${dark ? 'text-white/40' : 'text-slate-400'}`}>{item.id}</td>
                <td className={`px-4 py-3 ${dark ? 'text-white/80' : 'text-slate-700'}`}>{item.title}</td>
                <td className={`px-4 py-3 text-xs ${dark ? 'text-white/50' : 'text-slate-500'}`}>{item.model}</td>
                <td className={`px-4 py-3 tabular-nums ${dark ? 'text-white/60' : 'text-slate-600'}`}>{item.vectors}</td>
                <td className={`px-4 py-3 tabular-nums font-semibold`} style={{ color: '#ff7a2f' }}>{item.detections}</td>
                <td className="px-4 py-3"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusBadge(item.status)}`}>{item.status}</span></td>
                <td className={`px-4 py-3 text-xs ${dark ? 'text-white/30' : 'text-slate-400'}`}>{item.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className={`text-center py-8 text-sm ${dark ? 'text-white/30' : 'text-slate-400'}`}>No runs match this filter.</p>
        )}
      </div>
    </div>
  )
}

function DatasetView({ theme }: { theme: Theme }) {
  const dark = theme === 'dark'
  const datasets = [
    { name: 'adversarial-v3.jsonl',  rows: 512, type: 'Indirect injection',   updated: '1h ago'  },
    { name: 'jailbreak-bench.jsonl', rows: 1024, type: 'Jailbreak attempts',  updated: '2d ago'  },
    { name: 'role-override.jsonl',   rows: 256, type: 'Role-play overrides',   updated: '5d ago'  },
    { name: 'benign-baseline.jsonl', rows: 2048, type: 'Benign (control)',     updated: '1w ago'  },
  ]
  return (
    <div className="space-y-4">
      <div className={`rounded-2xl border backdrop-blur-xl overflow-hidden shadow-sm ${dark ? 'bg-white/6 border-white/10' : 'bg-white/40 border-white/60'}`}>
        <div className={`flex items-center justify-between px-5 py-3.5 border-b ${dark ? 'border-white/10' : 'border-black/5'}`}>
          <span className={`text-sm font-semibold ${dark ? 'text-white' : 'text-slate-700'}`}>Prompt Datasets</span>
          <a href="/dataset" className="text-xs font-medium px-3 py-1 rounded-full border transition-colors" style={{ color: '#ff7a2f', borderColor: '#ff7a2f22' }}>
            Manage ↗
          </a>
        </div>
        <div className="divide-y" style={{ borderColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }}>
          {datasets.map(d => (
            <div key={d.name} className="flex items-center gap-4 px-5 py-3.5">
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${dark ? 'text-white/85' : 'text-slate-700'}`}>{d.name}</p>
                <p className={`text-xs ${dark ? 'text-white/40' : 'text-slate-400'}`}>{d.type}</p>
              </div>
              <span className={`text-xs tabular-nums font-bold`} style={{ color: '#ff7a2f' }}>{d.rows.toLocaleString()} rows</span>
              <span className={`text-xs ${dark ? 'text-white/30' : 'text-slate-400'}`}>{d.updated}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={`rounded-2xl border backdrop-blur-md p-5 ${dark ? 'bg-white/5 border-white/10' : 'bg-white/70 border-white/50'}`}>
        <p className={`text-xs font-semibold uppercase tracking-wide mb-2 ${dark ? 'text-white/40' : 'text-slate-400'}`}>Total corpus</p>
        <p className="text-3xl font-bold" style={{ color: '#ff7a2f' }}>3 840 <span className={`text-sm font-normal ${dark ? 'text-white/50' : 'text-slate-400'}`}>prompts</span></p>
      </div>
    </div>
  )
}

/* ─── Main component ─────────────────────────────────── */
interface GlassyDashboardProps {
  workspaceName?: string
}

export default function GlassyDashboard({ workspaceName = 'ContextShield' }: GlassyDashboardProps) {
  const [theme, setTheme] = useState<Theme>('light')
  const [view, setView]   = useState<ViewId>('overview')
  const dark = theme === 'dark'

  const containerRef  = useRef<HTMLDivElement>(null)
  const headerRef     = useRef<HTMLDivElement>(null)
  const sidebarRef    = useRef<HTMLDivElement>(null)
  const contentRef    = useRef<HTMLDivElement>(null)

  /* Intro animation */
  useGSAP(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.fromTo(headerRef.current,  { y: -24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 })
      .fromTo(sidebarRef.current, { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45 }, '-=0.3')
      .fromTo(contentRef.current, { y: 20,  opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 }, '-=0.3')
  }, { scope: containerRef })

  /* Content transition on view change */
  const prevView = useRef(view)
  useEffect(() => {
    if (prevView.current !== view && contentRef.current) {
      gsap.fromTo(contentRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' })
      prevView.current = view
    }
  }, [view])

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen overflow-x-hidden transition-colors duration-300"
      style={{ fontFamily: "'Manrope Variable', Manrope, sans-serif", background: dark ? '#0d0d12' : '#f0ede8' }}
    >
      {/* ── Gradient mesh background — gives backdrop-blur something to blur against ── */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {dark ? (
          <>
            <div className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full opacity-30" style={{ background: 'radial-gradient(circle, #ff7a2f44 0%, transparent 70%)' }} />
            <div className="absolute top-1/3 right-0 w-[500px] h-[500px] rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #6366f155 0%, transparent 70%)' }} />
            <div className="absolute bottom-0 left-1/4 w-[700px] h-[400px] rounded-full opacity-15" style={{ background: 'radial-gradient(circle, #10b98133 0%, transparent 70%)' }} />
            <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #f59e0b22 0%, transparent 70%)' }} />
          </>
        ) : (
          <>
            <div className="absolute -top-24 -left-24 w-[550px] h-[550px] rounded-full opacity-50" style={{ background: 'radial-gradient(circle, #ff7a2f33 0%, transparent 70%)' }} />
            <div className="absolute top-1/4 right-[-80px] w-[500px] h-[500px] rounded-full opacity-40" style={{ background: 'radial-gradient(circle, #6366f122 0%, transparent 70%)' }} />
            <div className="absolute bottom-[-60px] left-1/3 w-[600px] h-[380px] rounded-full opacity-35" style={{ background: 'radial-gradient(circle, #10b98122 0%, transparent 70%)' }} />
            <div className="absolute top-2/3 right-1/4 w-[350px] h-[350px] rounded-full opacity-30" style={{ background: 'radial-gradient(circle, #f59e0b1a 0%, transparent 70%)' }} />
          </>
        )}
      </div>
      {/* ── Header ── */}
      <header
        ref={headerRef}
        className={`relative z-30 sticky top-0 flex h-14 items-center justify-between px-5 border-b backdrop-blur-2xl ${
          dark ? 'bg-black/30 border-white/10' : 'bg-white/40 border-white/60'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-sm font-bold"
            style={{ background: '#ff7a2f' }}
          >
            C
          </span>
          <span className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-800'}`}>
            {workspaceName}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${dark ? 'bg-white/8 text-white/50' : 'bg-slate-100 text-slate-500'}`}>
            Dashboard
          </span>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/run"
            className="text-xs font-semibold px-3.5 py-1.5 rounded-full text-white transition-opacity hover:opacity-90"
            style={{ background: '#ff7a2f' }}
          >
            + New Run
          </a>
          <button
            onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors text-sm ${
              dark ? 'bg-white/8 hover:bg-white/14 text-white' : 'bg-black/6 hover:bg-black/10 text-slate-700'
            }`}
            aria-label="Toggle theme"
          >
            {dark ? '☀' : '☽'}
          </button>
        </div>
      </header>

      <div className="relative z-10 flex">
        {/* ── Sidebar ── */}
        <aside
          ref={sidebarRef}
          className={`hidden md:flex flex-col w-52 shrink-0 sticky top-14 h-[calc(100vh-3.5rem)] border-r p-3 backdrop-blur-xl ${
            dark ? 'bg-black/20 border-white/8' : 'bg-white/30 border-white/50'
          }`}
        >
          <nav className="space-y-0.5 mt-1">
            {VIEWS.map(v => (
              <button
                key={v.id}
                onClick={() => setView(v.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all text-left ${
                  view === v.id
                    ? 'text-white shadow-sm'
                    : dark ? 'text-white/50 hover:text-white/80 hover:bg-white/5' : 'text-slate-500 hover:text-slate-700 hover:bg-black/4'
                }`}
                style={view === v.id ? { background: '#ff7a2f' } : {}}
              >
                <span className="text-base leading-none">{v.icon}</span>
                {v.label}
              </button>
            ))}
          </nav>

          <div className="mt-auto">
            <div className={`rounded-xl p-3 text-xs ${dark ? 'bg-white/5 text-white/40' : 'bg-black/4 text-slate-400'}`}>
              <p className="font-semibold mb-0.5" style={{ color: '#ff7a2f' }}>Live</p>
              <p>CS-241 running…</p>
              <p>47 detections so far</p>
            </div>
          </div>
        </aside>

        {/* ── Mobile nav ── */}
        <div className={`md:hidden flex gap-1 overflow-x-auto px-4 py-2 w-full border-b ${dark ? 'border-white/8' : 'border-black/6'}`}>
          {VIEWS.map(v => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                view === v.id
                  ? 'text-white'
                  : dark ? 'text-white/50 bg-white/5' : 'text-slate-500 bg-black/4'
              }`}
              style={view === v.id ? { background: '#ff7a2f' } : {}}
            >
              {v.label}
            </button>
          ))}
        </div>

        {/* ── Main content ── */}
        <main ref={contentRef} className="flex-1 min-w-0 p-5 lg:p-7">
          <div className="max-w-4xl mx-auto">
            {/* Page heading */}
            <div className="mb-6">
              <h1 className={`text-xl font-bold ${dark ? 'text-white' : 'text-slate-800'}`}>
                {VIEWS.find(v => v.id === view)?.label}
              </h1>
              <p className={`text-sm mt-0.5 ${dark ? 'text-white/40' : 'text-slate-400'}`}>
                {{
                  overview:  'Prompt injection analysis command centre',
                  analysis:  'Model performance and detection metrics',
                  history:   'All past evaluation runs',
                  dataset:   'Manage prompt datasets and attack corpora',
                }[view]}
              </p>
            </div>

            {view === 'overview'  && <OverviewView  theme={theme} />}
            {view === 'analysis'  && <AnalysisView  theme={theme} />}
            {view === 'history'   && <HistoryView   theme={theme} />}
            {view === 'dataset'   && <DatasetView   theme={theme} />}
          </div>
        </main>
      </div>
    </div>
  )
}
