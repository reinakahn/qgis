import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
  LineChart, Line, Legend,
} from 'recharts'
import { PROVISIONS, CATEGORIES } from '../data/provisions.js'
import { CITIES } from '../data/cities.js'
import { ALL_REPORTS, YEARS } from '../data/reports.js'
import { fmt, complianceBadge } from '../utils/analytics.js'
import { ScoreBadge, ComplianceBadge } from '../components/ScoreBadge.jsx'
import StatCard from '../components/StatCard.jsx'
import { BookOpen, Filter } from 'lucide-react'

const CITY_COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6']

export default function Provisions() {
  const navigate = useNavigate()
  const [selectedProv, setSelectedProv] = useState('C.7')
  const [selectedCat, setSelectedCat]   = useState('All')

  const prov = PROVISIONS.find(p => p.code === selectedProv)

  // Cross-city comparison for selected provision
  const crossCityData = CITIES.map((city, i) => {
    const latestRep = ALL_REPORTS.filter(r => r.cityId === city.id).sort((a, b) => b.year - a.year)[0]
    const p = latestRep?.provisions.find(x => x.code === selectedProv)
    return {
      city:      city.name,
      Score:     p?.score ?? 0,
      Compliance: p ? Math.round(p.compliance * 100) : 0,
      Allocated: p?.allocated ?? 0,
      Spent:     p?.spent ?? 0,
      color:     CITY_COLORS[i],
    }
  })

  // Trend: compliance per city over years for this provision
  const trendData = YEARS.map(y => {
    const row = { year: y }
    CITIES.forEach(city => {
      const r = ALL_REPORTS.find(r => r.cityId === city.id && r.year === y)
      const p = r?.provisions.find(x => x.code === selectedProv)
      row[city.name] = p ? Math.round(p.compliance * 100) : null
    })
    return row
  })

  // All provisions summary with optional category filter
  const filtered = PROVISIONS.filter(p => selectedCat === 'All' || p.category === selectedCat)

  const provSummaryData = filtered.map(p => {
    const all = ALL_REPORTS.filter(r => r.year === 2024).flatMap(r => r.provisions.filter(x => x.code === p.code))
    const avgScore      = Math.round(all.reduce((s, x) => s + x.score, 0) / all.length)
    const avgCompliance = +(all.reduce((s, x) => s + x.compliance, 0) / all.length).toFixed(3)
    const totalAlloc    = all.reduce((s, x) => s + x.allocated, 0)
    const worstCity     = CITIES.reduce((worst, city, i) => {
      const r = ALL_REPORTS.find(r => r.cityId === city.id && r.year === 2024)
      const pp = r?.provisions.find(x => x.code === p.code)
      return (pp?.score ?? 100) < (worst?.score ?? 100) ? { city, score: pp?.score } : worst
    }, null)
    return { ...p, avgScore, avgCompliance, totalAlloc, worstCity }
  })

  // Avg allocation per provision across all cities (latest year)
  const allocBarData = PROVISIONS.map(p => {
    const all = ALL_REPORTS.filter(r => r.year === 2024).flatMap(r => r.provisions.filter(x => x.code === p.code))
    const avg = Math.round(all.reduce((s, x) => s + x.allocated, 0) / all.length)
    return { code: p.code, 'Avg Allocation': avg }
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 flex-wrap">
        <BookOpen size={22} className="text-blue-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Provision Explorer</h1>
          <p className="text-sm text-gray-500">Drill into any provision and compare performance across cities</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Filter size={14} className="text-gray-400" />
          <span className="text-sm text-gray-500">Category:</span>
          {['All', ...CATEGORIES].map(cat => (
            <button key={cat} onClick={() => setSelectedCat(cat)}
              className={cat === selectedCat ? 'btn-primary text-xs px-2 py-1' : 'btn-secondary text-xs px-2 py-1'}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Provision selector */}
      <div className="card p-4">
        <p className="text-xs font-medium text-gray-500 mb-3 uppercase tracking-wide">Select Provision to Drill Into</p>
        <div className="flex flex-wrap gap-2">
          {PROVISIONS.map(p => {
            const all = ALL_REPORTS.filter(r => r.year === 2024).flatMap(r => r.provisions.filter(x => x.code === p.code))
            const avgScore = Math.round(all.reduce((s, x) => s + x.score, 0) / all.length)
            const color    = avgScore >= 85 ? 'border-green-300 bg-green-50' : avgScore >= 70 ? 'border-yellow-300 bg-yellow-50' : 'border-red-300 bg-red-50'
            const active   = selectedProv === p.code ? 'ring-2 ring-blue-500 ring-offset-1' : ''
            return (
              <button key={p.code} onClick={() => setSelectedProv(p.code)}
                className={`border rounded-lg px-3 py-2 text-left transition-all hover:shadow-sm ${color} ${active}`}>
                <div className="font-mono font-bold text-sm text-gray-800">{p.code}</div>
                <div className="text-xs text-gray-500 mt-0.5 w-28 truncate">{p.name}</div>
                <div className="text-xs font-semibold mt-1">{avgScore}/100</div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Selected provision detail */}
      {prov && (
        <>
          <div className="card p-5 bg-blue-50 border-blue-200">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono font-bold text-2xl text-blue-700">{prov.code}</span>
                <h2 className="text-xl font-bold text-gray-900 mt-0.5">{prov.name}</h2>
                <p className="text-sm text-gray-600 mt-1 max-w-2xl">{prov.description}</p>
              </div>
              <span className="badge badge-blue">{prov.category}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Cross-city compliance bar */}
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Compliance by City — FY 2024</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={crossCityData} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="city" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip formatter={(v, n) => [`${v}%`, n]} />
                  <Bar dataKey="Compliance" radius={[4, 4, 0, 0]}>
                    {crossCityData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Trend line */}
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Compliance Trend (2021–2024)</h3>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                  <YAxis domain={[40, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip formatter={(v) => [`${v}%`]} />
                  <Legend />
                  {CITIES.map((city, i) => (
                    <Line key={city.id} type="monotone" dataKey={city.name}
                      stroke={CITY_COLORS[i]} strokeWidth={2} dot />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Per-city provision table */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">City-by-City Breakdown — {prov.code} {prov.name} (FY 2024)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-gray-500 border-b border-gray-100">
                    <th className="text-left pb-2 font-medium">City</th>
                    <th className="text-right pb-2 font-medium">Allocated</th>
                    <th className="text-right pb-2 font-medium">Spent</th>
                    <th className="text-right pb-2 font-medium">Utilisation</th>
                    <th className="text-right pb-2 font-medium">Compliance</th>
                    <th className="text-right pb-2 font-medium">Score</th>
                    <th className="text-right pb-2 font-medium">Incidents</th>
                    <th className="text-left pb-2 pl-4 font-medium">Issues</th>
                  </tr>
                </thead>
                <tbody>
                  {CITIES.map(city => {
                    const r = ALL_REPORTS.filter(x => x.cityId === city.id).sort((a, b) => b.year - a.year)[0]
                    const p = r?.provisions.find(x => x.code === selectedProv)
                    if (!p) return null
                    const util = p.spent / p.allocated
                    return (
                      <tr key={city.id} className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer"
                        onClick={() => navigate(`/city/${city.id}`)}>
                        <td className="py-2 font-medium text-blue-700 hover:underline">{city.name}</td>
                        <td className="py-2 text-right text-gray-600">{fmt.currency(p.allocated)}</td>
                        <td className="py-2 text-right text-gray-600">{fmt.currency(p.spent)}</td>
                        <td className="py-2 text-right">
                          <span className={util >= 0.95 ? 'text-green-700' : util >= 0.8 ? 'text-yellow-600' : 'text-red-600'}>
                            {fmt.pct(util)}
                          </span>
                        </td>
                        <td className="py-2 text-right"><ComplianceBadge rate={p.compliance} /></td>
                        <td className="py-2 text-right"><ScoreBadge score={p.score} /></td>
                        <td className="py-2 text-right">
                          <span className={p.incidents > 3 ? 'text-red-600 font-semibold' : 'text-gray-500'}>{p.incidents}</span>
                        </td>
                        <td className="py-2 pl-4 text-xs text-orange-600 truncate max-w-xs">{p.notes || '—'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Avg allocation bar chart all provisions */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Average Allocation per Provision — FY 2024 (all cities)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={allocBarData} barCategoryGap="25%">
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="code" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${(v/1e6).toFixed(1)}M`} />
            <Tooltip formatter={(v) => [fmt.currency(v), 'Avg Allocation']} />
            <Bar dataKey="Avg Allocation" fill="#6366f1" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Provision summary table */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          All Provisions Summary {selectedCat !== 'All' ? `— ${selectedCat}` : ''} (FY 2024 avg)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-gray-500 border-b border-gray-100">
                <th className="text-left pb-2 font-medium">Code</th>
                <th className="text-left pb-2 font-medium">Name</th>
                <th className="text-left pb-2 font-medium">Category</th>
                <th className="text-right pb-2 font-medium">Avg Score</th>
                <th className="text-right pb-2 font-medium">Avg Compliance</th>
                <th className="text-right pb-2 font-medium">Total Alloc.</th>
                <th className="text-left pb-2 pl-4 font-medium">Weakest City</th>
              </tr>
            </thead>
            <tbody>
              {provSummaryData.map(p => (
                <tr key={p.code} className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setSelectedProv(p.code)}>
                  <td className="py-2 font-mono font-semibold text-blue-700">{p.code}</td>
                  <td className="py-2 text-gray-800">{p.name}</td>
                  <td className="py-2"><span className="badge badge-blue">{p.category}</span></td>
                  <td className="py-2 text-right"><ScoreBadge score={p.avgScore} /></td>
                  <td className="py-2 text-right"><ComplianceBadge rate={p.avgCompliance} /></td>
                  <td className="py-2 text-right text-gray-600">{fmt.currency(p.totalAlloc)}</td>
                  <td className="py-2 pl-4 text-sm">
                    {p.worstCity && (
                      <span className="text-red-600 font-medium">
                        {p.worstCity.city?.name}
                        <span className="text-gray-400 ml-1">({p.worstCity.score})</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
