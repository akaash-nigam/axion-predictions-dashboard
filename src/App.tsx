import { useState, useEffect } from 'react'
import './index.css'

// ── Types ──────────────────────────────────────────────────────────────────────

interface Source {
  id: string
  name: string
  type: string
  region: string
}

interface Prediction {
  id: string
  category: 'geopolitics' | 'economics' | 'other'
  subcategory: string
  title: string
  text: string
  timeframe_label: string
  timeframe_start: string
  timeframe_end: string
  sources: string[]
  tags: string[]
}

interface PredictionsData {
  meta: { last_updated: string; sources_count: number; predictions_count: number }
  sources: Source[]
  predictions: Prediction[]
}

// ── Convergence bar ────────────────────────────────────────────────────────────

function ConvergenceBar({ count, max = 8 }: { count: number; max?: number }) {
  const pct = Math.min(count / max, 1)
  const color = count >= 5 ? '#ef4444' : count >= 3 ? '#f97316' : '#eab308'
  const label = count >= 5 ? 'High Convergence' : count >= 3 ? 'Moderate' : 'Single Source'
  return (
    <div className="flex items-center gap-2 mt-2">
      <div className="flex-1 h-1.5 bg-[#1e2736] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct * 100}%`, backgroundColor: color }} />
      </div>
      <span className="text-xs tabular-nums" style={{ color }}>{count} source{count !== 1 ? 's' : ''}</span>
      <span className="text-xs text-gray-600">·</span>
      <span className="text-xs" style={{ color }}>{label}</span>
    </div>
  )
}

// ── Prediction card ────────────────────────────────────────────────────────────

function PredictionCard({ pred, sources }: { pred: Prediction; sources: Source[] }) {
  const [open, setOpen] = useState(false)
  const srcNames = pred.sources.map(id => sources.find(s => s.id === id)?.name ?? id)
  const borderColor = pred.sources.length >= 5 ? 'border-red-500/30' : pred.sources.length >= 3 ? 'border-orange-500/30' : 'border-yellow-500/20'

  return (
    <div className={`bg-[#0d1117] rounded-xl border ${borderColor} p-4 cursor-pointer hover:border-opacity-60 transition-all`}
         onClick={() => setOpen(!open)}>
      <div className="flex justify-between items-start gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-gray-500 bg-[#1e2736] px-2 py-0.5 rounded">{pred.timeframe_label}</span>
            {pred.sources.length >= 5 && (
              <span className="text-xs text-red-400 bg-red-900/20 px-2 py-0.5 rounded border border-red-500/30">HIGH CONVERGENCE</span>
            )}
          </div>
          <h3 className="text-white font-semibold text-sm leading-snug">{pred.title}</h3>
          <ConvergenceBar count={pred.sources.length} />
        </div>
        <span className="text-gray-600 text-lg mt-1">{open ? '▲' : '▼'}</span>
      </div>

      {open && (
        <div className="mt-4 pt-4 border-t border-[#1e2736] space-y-3">
          <p className="text-gray-300 text-sm leading-relaxed">{pred.text}</p>
          <div>
            <p className="text-gray-500 text-xs mb-2">Sources ({pred.sources.length}):</p>
            <div className="flex flex-wrap gap-1.5">
              {srcNames.map(n => (
                <span key={n} className="text-xs bg-[#151b28] text-gray-300 px-2 py-1 rounded border border-[#1e2736]">{n}</span>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-1">
            {pred.tags.map(t => (
              <span key={t} className="text-xs text-gray-600 bg-[#0a0e17] px-2 py-0.5 rounded">#{t}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Section header ─────────────────────────────────────────────────────────────

function SectionHeader({ title, count, color }: { title: string; count: number; color: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="w-1 h-6 rounded" style={{ backgroundColor: color }} />
      <h2 className="text-white font-bold text-lg">{title}</h2>
      <span className="text-gray-500 text-sm">{count} predictions</span>
    </div>
  )
}

// ── Tabs ───────────────────────────────────────────────────────────────────────

type TabId = 'economics' | 'geopolitics' | 'other'
type EconSubTab = 'all' | 'north_america' | 'india'

const TABS: { id: TabId; label: string; color: string }[] = [
  { id: 'economics', label: 'Economics & Markets', color: '#10b981' },
  { id: 'geopolitics', label: 'Geopolitics', color: '#ef4444' },
  { id: 'other', label: 'Other Predictions', color: '#8b5cf6' },
]

const ECON_SUBTABS: { id: EconSubTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'north_america', label: 'North America' },
  { id: 'india', label: 'India' },
]

// ── Source filter sidebar ──────────────────────────────────────────────────────

function SourceFilter({ sources, active, onToggle }: {
  sources: Source[]
  active: Set<string>
  onToggle: (id: string) => void
}) {
  return (
    <div className="bg-[#151b28] rounded-xl border border-[#1e2736] p-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-gray-300 text-sm font-semibold">Sources</h3>
        <span className="text-gray-500 text-xs">{active.size}/{sources.length}</span>
      </div>
      <div className="space-y-1.5 max-h-[600px] overflow-y-auto">
        {sources.map(s => (
          <label key={s.id} className="flex items-center gap-2 cursor-pointer group">
            <input
              type="checkbox"
              checked={active.has(s.id)}
              onChange={() => onToggle(s.id)}
              className="accent-blue-500"
            />
            <div className="flex-1 min-w-0">
              <div className="text-gray-300 text-xs font-medium truncate group-hover:text-white">{s.name}</div>
              <div className="text-gray-600 text-xs">{s.type} · {s.region}</div>
            </div>
          </label>
        ))}
      </div>
    </div>
  )
}

// ── Convergence summary ────────────────────────────────────────────────────────

function ConvergenceSummary({ predictions }: { predictions: Prediction[] }) {
  const high = predictions.filter(p => p.sources.length >= 5)
  if (!high.length) return null
  return (
    <div className="bg-red-900/10 border border-red-500/20 rounded-xl p-4 mb-6">
      <h3 className="text-red-400 font-semibold text-sm mb-2">High Convergence Events — Multiple Sources Agree</h3>
      <div className="space-y-1">
        {high.map(p => (
          <div key={p.id} className="flex items-center gap-2 text-sm">
            <span className="text-red-400">▶</span>
            <span className="text-gray-300">{p.title}</span>
            <span className="text-gray-600 text-xs">({p.timeframe_label})</span>
            <span className="text-red-400 text-xs ml-auto">{p.sources.length} sources</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Main App ───────────────────────────────────────────────────────────────────

export default function App() {
  const [data, setData] = useState<PredictionsData | null>(null)
  const [activeTab, setActiveTab] = useState<TabId>('economics')
  const [econSubTab, setEconSubTab] = useState<EconSubTab>('all')
  const [activeSources, setActiveSources] = useState<Set<string>>(new Set())

  useEffect(() => {
    const base = import.meta.env.BASE_URL
    fetch(`${base}data/predictions.json`)
      .then(r => r.json())
      .then((d: PredictionsData) => {
        setData(d)
        setActiveSources(new Set(d.sources.map(s => s.id)))
      })
  }, [])

  if (!data) {
    return (
      <div className="min-h-screen bg-[#0a0e17] flex items-center justify-center">
        <div className="text-gray-400">Loading predictions...</div>
      </div>
    )
  }

  const toggleSource = (id: string) => {
    setActiveSources(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  // Filter by active tab + sources
  const filtered = data.predictions.filter(p => {
    if (p.category !== activeTab) return false
    if (activeTab === 'economics' && econSubTab !== 'all' && p.subcategory !== econSubTab) return false
    if (!p.sources.some(s => activeSources.has(s))) return false
    return true
  })

  // Sort by convergence (most sources first)
  const sorted = [...filtered].sort((a, b) => b.sources.length - a.sources.length)

  const activeTabDef = TABS.find(t => t.id === activeTab)!

  return (
    <div className="min-h-screen bg-[#0a0e17]">
      {/* Header */}
      <header className="bg-[#0d1117] border-b border-[#1e2736] px-6 py-4">
        <div className="max-w-[1400px] mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-white font-bold text-xl tracking-wide">GLOBAL PREDICTIONS TIMELINE</h1>
            <p className="text-gray-500 text-xs mt-0.5">
              {data.sources.length} sources · {data.predictions.length} predictions · 2025–2032
              <span className="ml-3 text-gray-600">Updated {data.meta.last_updated}</span>
            </p>
          </div>
          <div className="text-right">
            <div className="text-gray-400 text-xs">Axion Research</div>
            <div className="text-gray-600 text-xs">Vedic · Western · Market Analysts · Prophets</div>
          </div>
        </div>
      </header>

      {/* Main tabs */}
      <div className="bg-[#0d1117] border-b border-[#1e2736] px-6">
        <div className="max-w-[1400px] mx-auto flex gap-1">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'text-white border-current'
                  : 'text-gray-500 border-transparent hover:text-gray-300'
              }`}
              style={activeTab === tab.id ? { borderColor: tab.color, color: tab.color } : {}}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Economics sub-tabs */}
      {activeTab === 'economics' && (
        <div className="bg-[#151b28] border-b border-[#1e2736] px-6">
          <div className="max-w-[1400px] mx-auto flex gap-1 py-2">
            {ECON_SUBTABS.map(sub => (
              <button
                key={sub.id}
                onClick={() => setEconSubTab(sub.id)}
                className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  econSubTab === sub.id
                    ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Body */}
      <div className="max-w-[1400px] mx-auto px-6 py-6 flex gap-6">
        {/* Sidebar */}
        <div className="w-56 flex-shrink-0">
          <SourceFilter sources={data.sources} active={activeSources} onToggle={toggleSource} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <SectionHeader
            title={activeTabDef.label}
            count={sorted.length}
            color={activeTabDef.color}
          />

          <ConvergenceSummary predictions={sorted} />

          {sorted.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              No predictions match current filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {sorted.map(pred => (
                <PredictionCard key={pred.id} pred={pred} sources={data.sources} />
              ))}
            </div>
          )}
        </div>
      </div>

      <footer className="text-center py-4 text-gray-700 text-xs border-t border-[#1e2736] mt-8">
        Axion Research © 2026 · Sources: Vedic Astrologers, Western Astrologers, Market Analysts, Prophets
      </footer>
    </div>
  )
}
