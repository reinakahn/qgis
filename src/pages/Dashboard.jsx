import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend,
  LineChart, Line,
} from 'recharts'
import { Building2, TrendingUp, AlertTriangle, CheckCircle, DollarSign, Users } from 'lucide-react'
import { CITIES } from '../data/cities.js'
import { ALL_REPORTS, latestReport, reportsByCity, YEARS } from '../data/reports.js'
import { PROVISIONS } from '../data/provisions.js'
import { fmt } from '../utils/analytics.js'
import StatCard from '../components/StatCard.jsx'
import { ScoreBadge, ComplianceBadge } from '../components/ScoreBadge.jsx'

// ─── Aggregate helpers ────────────────────────────────────────────────────────

function buildCitySummary() {
  return CITIES.map(city => {
    const report = latestReport(city.id)
    if (!report) return null
    return { city, report }
  }).filter(Boolean)
}

function buildProvisionAverages() {
  return PROVISIONS.map(prov => {
    const vals = ALL_REPORTS.flatMap(r => r.provisions.filter(p => p.code === prov.code))
    const avgScore      = Math.round(vals.reduce((s, p) => s + p.score, 0) / vals.length)
    const avgCompliance = +(vals.reduce((s, p) => s + p.compliance, 0) / vals.length).toFixed(3)
    return { code: prov.code, name: prov.name, avgScore, avgCompliance }
  })
}

function buildYearTrend() {
  return YEARS.map(year => {
    const yearReports = ALL_REPORTS.filter(r => r.year === year)
    const avgScore    = Math.round(yearReports.reduce((s, r) => s + r.avgScore, 0) / yearReports.length)
    const avgComp     = +(yearReports.reduce((s, r) => s + r.avgCompliance, 0) / yearReports.length * 100).toFixed(1)
    return { year, avgScore, avgCompliance: avgComp }
  })
}

const COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6']

export default function Dashboard() {
  const navigate = useNavigate()
  const [selectedYear, setSelectedYear] = useState(2024)

  const summaries       = buildCitySummary()
  const provisionAvgs   = buildProvisionAverages()
  const yearTrend       = buildYearTrend()

  // Total budget across all cities in selected year
  const yearReports = ALL_REPORTS.filter(r => r.year === selectedYear)
  const totalBudget = yearReports.reduce((s, r) => s + r.totalAllocated, 0)
  const totalSpent  = yearReports.reduce((s, r) => s + r.totalSpent, 0)
  const avgScore    = Math.round(yearReports.reduce((s, r) => s + r.avgScore, 0) / yearReports.length)
  const avgComp     = +(yearReports.reduce((s, r) => s + r.avgCompliance, 0) / yearReports.length * 100).toFixed(1)

  // Per-city bar data for selected year
  const cityBarData = CITIES.map((city, i) => {
    const r = ALL_REPORTS.find(r => r.cityId === city.id && r.year === selectedYear)
    return {
      name:      city.name,
      Score:     r?.avgScore ?? 0,
      Compliance: r ? Math.round(r.avgCompliance * 100) : 0,
      fill:       COLORS[i % COLORS.length],
    }
  })

  // Radar: per-provision average compliance (latest year)
  const radarData = provisionAvgs.map(p => ({
    provision: p.code,
    Compliance: Math.round(p.avgCompliance * 100),
  }))

  // Stacked provision bar (avg score per provision, all cities latest year)
  const provisionBarData = PROVISIONS.map(prov => {
    const row = { provision: prov.code }
    CITIES.forEach(city => {
      const r = ALL_REPORTS.find(r => r.cityId === city.id && r.year === selectedYear)
      const p = r?.provisions.find(p => p.code === prov.code)
      row[city.name] = p?.score ?? 0
    })
    return row
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">City Reports Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Fiscal year performance across {CITIES.length} cities · {PROVISIONS.length} provisions</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Fiscal Year:</span>
          {YEARS.map(y => (
            <button
              key={y}
              onClick={() => setSelectedYear(y)}
              className={y === selectedYear ? 'btn-primary' : 'btn-secondary'}
            >{y}</button>
          ))}
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Budget Allocated" value={fmt.currency(totalBudget)} sub={`FY ${selectedYear} · all cities`} color="blue" icon={DollarSign} />
        <StatCard label="Total Spent"             value={fmt.currency(totalSpent)} sub={`${fmt.pct(totalSpent/totalBudget)} utilisation`} color="purple" icon={TrendingUp} />
        <StatCard label="Avg Performance Score"   value={avgScore}  sub="out of 100 · all cities" color={avgScore >= 80 ? 'green' : avgScore >= 65 ? 'yellow' : 'red'} icon={CheckCircle} />
        <StatCard label="Avg Compliance Rate"     value={`${avgComp}%`} sub="all provisions" color={avgComp >= 88 ? 'green' : avgComp >= 75 ? 'yellow' : 'red'} icon={AlertTriangle} />
      </div>

      {/* City cards */}
      <section>
        <h2 className="text-base font-semibold text-gray-700 mb-3">City Overview — FY {selectedYear}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {CITIES.map((city, i) => {
            const r = ALL_REPORTS.find(r => r.cityId === city.id && r.year === selectedYear)
            if (!r) return null
            const worstProv = r.provisions.reduce((w, p) => p.score < w.score ? p : w)
            return (
              <button
                key={city.id}
                onClick={() => navigate(`/city/${city.id}`)}
                className="card p-4 text-left hover:shadow-md hover:border-blue-300 transition-all group"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-900 group-hover:text-blue-700">{city.name}</p>
                    <p className="text-xs text-gray-400">{city.state} · {fmt.num(city.population)} pop.</p>
                  </div>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ background: COLORS[i % COLORS.length] }}>
                    {city.name[0]}
                  </div>
                </div>
                <div className="space-y-1.5 mt-3">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Score</span>
                    <ScoreBadge score={r.avgScore} />
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Compliance</span>
                    <ComplianceBadge rate={r.avgCompliance} />
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Budget Used</span>
                    <span className="font-medium">{fmt.pct(r.utilizationRate)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1 pt-1 border-t border-gray-100">
                    <span>Weakest</span>
                    <span className="font-medium text-red-600 text-xs">{worstProv.code}</span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* City score comparison bar */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Performance Score by City — FY {selectedYear}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={cityBarData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v, n) => [`${v}`, n]} />
              <Bar dataKey="Score" radius={[4, 4, 0, 0]}>
                {cityBarData.map((entry, i) => (
                  <rect key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Multi-year trend */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">All-City Trend (2021–2024)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={yearTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="year" tick={{ fontSize: 12 }} />
              <YAxis yAxisId="left"  domain={[60, 100]} tick={{ fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" domain={[70, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line yAxisId="left"  type="monotone" dataKey="avgScore"      stroke="#3b82f6" strokeWidth={2} dot name="Avg Score" />
              <Line yAxisId="right" type="monotone" dataKey="avgCompliance" stroke="#10b981" strokeWidth={2} dot name="Avg Compliance %" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Provision compliance radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Avg Compliance by Provision (all cities)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid />
              <PolarAngleAxis dataKey="provision" tick={{ fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar name="Compliance %" dataKey="Compliance" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Provision score table */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Provision Summary (avg across all cities)</h3>
          <div className="overflow-auto max-h-72">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-500 border-b border-gray-100">
                  <th className="text-left pb-2 font-medium">Code</th>
                  <th className="text-left pb-2 font-medium">Name</th>
                  <th className="text-right pb-2 font-medium">Avg Score</th>
                  <th className="text-right pb-2 font-medium">Compliance</th>
                </tr>
              </thead>
              <tbody>
                {provisionAvgs.sort((a, b) => a.avgScore - b.avgScore).map(p => (
                  <tr key={p.code} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-1.5 font-mono font-medium text-blue-700">{p.code}</td>
                    <td className="py-1.5 text-gray-700">{p.name}</td>
                    <td className="py-1.5 text-right"><ScoreBadge score={p.avgScore} /></td>
                    <td className="py-1.5 text-right"><ComplianceBadge rate={p.avgCompliance} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Per-city provision heatmap */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Provision Score by City — FY {selectedYear}</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left pb-2 pr-4 font-medium text-gray-500">Provision</th>
                {CITIES.map(c => (
                  <th key={c.id} className="text-center pb-2 px-2 font-medium text-gray-500">{c.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PROVISIONS.map(prov => (
                <tr key={prov.code} className="border-b border-gray-50">
                  <td className="py-1.5 pr-4">
                    <span className="font-mono font-semibold text-blue-700">{prov.code}</span>
                    <span className="text-gray-500 ml-2">{prov.name}</span>
                  </td>
                  {CITIES.map(city => {
                    const r = ALL_REPORTS.find(r => r.cityId === city.id && r.year === selectedYear)
                    const p = r?.provisions.find(p => p.code === prov.code)
                    const s = p?.score ?? 0
                    const bg = s >= 85 ? 'bg-green-100 text-green-800'
                             : s >= 70 ? 'bg-yellow-100 text-yellow-800'
                             :           'bg-red-100 text-red-800'
                    return (
                      <td key={city.id} className="py-1.5 px-2 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded font-medium ${bg}`}>{s}</span>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
