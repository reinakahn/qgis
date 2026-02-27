import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
  LineChart, Line, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, Sector,
} from 'recharts'
import { ArrowLeft, AlertTriangle, TrendingDown, CheckCircle, DollarSign } from 'lucide-react'
import { CITY_MAP } from '../data/cities.js'
import { ALL_REPORTS, reportsByCity, YEARS } from '../data/reports.js'
import { PROVISIONS, PROVISION_MAP } from '../data/provisions.js'
import { fmt, computeProvisionPriorities, computeCityBudgetPlan } from '../utils/analytics.js'
import StatCard from '../components/StatCard.jsx'
import { ScoreBadge, ComplianceBadge, UrgencyBar } from '../components/ScoreBadge.jsx'

const SCORE_COLORS = (s) => s >= 85 ? '#10b981' : s >= 70 ? '#f59e0b' : '#ef4444'

// Custom active pie sector
function renderActiveShape(props) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props
  return (
    <g>
      <text x={cx} y={cy - 10} textAnchor="middle" fill="#1f2937" className="text-sm font-semibold" fontSize={13}>
        {payload.name}
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="#6b7280" fontSize={11}>
        {fmt.currency(value)} ({(percent * 100).toFixed(1)}%)
      </text>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius + 8}
        startAngle={startAngle} endAngle={endAngle} fill={fill} />
      <Sector cx={cx} cy={cy} innerRadius={outerRadius + 12} outerRadius={outerRadius + 16}
        startAngle={startAngle} endAngle={endAngle} fill={fill} />
    </g>
  )
}

export default function CityDetail() {
  const { cityId } = useParams()
  const navigate   = useNavigate()
  const city       = CITY_MAP[cityId]
  const [activeYear, setActiveYear] = useState(2024)
  const [activePie,  setActivePie]  = useState(0)

  if (!city) return <div className="p-8 text-red-600">City not found: {cityId}</div>

  const allReports  = reportsByCity(cityId)
  const currentRep  = allReports.find(r => r.year === activeYear) || allReports.at(-1)
  const budgetPlan  = computeCityBudgetPlan(cityId, allReports)

  // Trend line data per provision
  const trendData = YEARS.map(y => {
    const r    = allReports.find(r => r.year === y)
    const row  = { year: y }
    if (r) PROVISIONS.forEach(p => {
      const found = r.provisions.find(x => x.code === p.code)
      row[p.code] = found?.compliance ? Math.round(found.compliance * 100) : 0
    })
    return row
  })

  // Pie data: spending by provision current year
  const pieData = currentRep.provisions.map(p => ({
    name: PROVISION_MAP[p.code]?.name || p.code,
    code: p.code,
    value: p.spent,
  }))

  const PIE_COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#f97316','#84cc16','#ec4899','#6366f1']

  // Provision bar for current year
  const provBarData = currentRep.provisions.map(p => ({
    code: p.code,
    Score: p.score,
    Compliance: Math.round(p.compliance * 100),
    Allocated: p.allocated,
    Spent: p.spent,
    Incidents: p.incidents,
  }))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={() => navigate('/')} className="btn-secondary flex items-center gap-1">
          <ArrowLeft size={14} /> Back
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{city.name}, {city.state}</h1>
          <p className="text-sm text-gray-500">{city.region} Region · {fmt.num(city.population)} residents</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-sm text-gray-500">View year:</span>
          {YEARS.map(y => (
            <button key={y} onClick={() => setActiveYear(y)} className={y === activeYear ? 'btn-primary' : 'btn-secondary'}>{y}</button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Allocated"   value={fmt.currency(currentRep.totalAllocated)} sub={`FY ${activeYear}`} color="blue"   icon={DollarSign} />
        <StatCard label="Total Spent"        value={fmt.currency(currentRep.totalSpent)}     sub={fmt.pct(currentRep.utilizationRate) + ' util.'} color="purple" icon={TrendingDown} />
        <StatCard label="Avg Score"          value={currentRep.avgScore}  sub="0–100" color={currentRep.avgScore >= 80 ? 'green' : 'yellow'} icon={CheckCircle} />
        <StatCard label="Avg Compliance"     value={fmt.pct(currentRep.avgCompliance)} sub="all provisions" color={currentRep.avgCompliance >= 0.88 ? 'green' : 'yellow'} icon={AlertTriangle} />
      </div>

      {/* Provision performance bar + spending pie */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score per provision */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Provision Scores — FY {activeYear}</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={provBarData} layout="vertical" barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="code" tick={{ fontSize: 12, fontWeight: 600 }} width={36} />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null
                  const d = payload[0].payload
                  const prov = PROVISION_MAP[label]
                  return (
                    <div className="bg-white border border-gray-200 rounded-lg shadow p-3 text-xs space-y-1">
                      <p className="font-semibold">{prov?.name}</p>
                      <p>Score: <b>{d.Score}</b></p>
                      <p>Compliance: <b>{d.Compliance}%</b></p>
                      <p>Allocated: <b>{fmt.currency(d.Allocated)}</b></p>
                      <p>Spent: <b>{fmt.currency(d.Spent)}</b></p>
                      <p>Incidents: <b>{d.Incidents}</b></p>
                    </div>
                  )
                }}
              />
              <Bar dataKey="Score" radius={[0, 4, 4, 0]}>
                {provBarData.map((entry, i) => (
                  <Cell key={i} fill={SCORE_COLORS(entry.Score)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Spending distribution pie */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Spending Distribution — FY {activeYear}</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                activeIndex={activePie}
                activeShape={renderActiveShape}
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={110}
                dataKey="value"
                onMouseEnter={(_, i) => setActivePie(i)}
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Compliance trend over years */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Compliance Trend by Provision (2021–2024)</h3>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="year" tick={{ fontSize: 12 }} />
            <YAxis domain={[40, 100]} tick={{ fontSize: 11 }} unit="%" />
            <Tooltip formatter={(v) => [`${v}%`]} />
            <Legend />
            {PROVISIONS.map((p, i) => (
              <Line key={p.code} type="monotone" dataKey={p.code} name={p.code}
                stroke={PIE_COLORS[i % PIE_COLORS.length]} strokeWidth={1.5} dot={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed provision table */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Provision Details — FY {activeYear}</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-gray-500 border-b border-gray-100">
                <th className="text-left pb-2 font-medium">Code</th>
                <th className="text-left pb-2 font-medium">Name</th>
                <th className="text-right pb-2 font-medium">Allocated</th>
                <th className="text-right pb-2 font-medium">Spent</th>
                <th className="text-right pb-2 font-medium">Util.</th>
                <th className="text-right pb-2 font-medium">Compliance</th>
                <th className="text-right pb-2 font-medium">Score</th>
                <th className="text-right pb-2 font-medium">Incidents</th>
                <th className="text-left pb-2 font-medium pl-4">Notes</th>
              </tr>
            </thead>
            <tbody>
              {currentRep.provisions.map(p => {
                const prov = PROVISION_MAP[p.code]
                const util = p.spent / p.allocated
                return (
                  <tr key={p.code} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-2 font-mono font-semibold text-blue-700">{p.code}</td>
                    <td className="py-2 text-gray-800">{prov?.name}</td>
                    <td className="py-2 text-right text-gray-600">{fmt.currency(p.allocated)}</td>
                    <td className="py-2 text-right text-gray-600">{fmt.currency(p.spent)}</td>
                    <td className="py-2 text-right">
                      <span className={util >= 0.95 ? 'text-green-700' : util >= 0.80 ? 'text-yellow-600' : 'text-red-600'}>
                        {fmt.pct(util)}
                      </span>
                    </td>
                    <td className="py-2 text-right"><ComplianceBadge rate={p.compliance} /></td>
                    <td className="py-2 text-right"><ScoreBadge score={p.score} /></td>
                    <td className="py-2 text-right">
                      <span className={p.incidents > 3 ? 'text-red-600 font-semibold' : 'text-gray-600'}>{p.incidents}</span>
                    </td>
                    <td className="py-2 pl-4 text-xs text-orange-600 max-w-xs truncate">{p.notes || '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Priority recommendations preview */}
      <div className="card p-5 border-l-4 border-blue-500">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-700">Top Spending Priorities for Next Fiscal Year</h3>
          <button onClick={() => navigate('/analytics')} className="btn-primary text-xs">Full Analytics →</button>
        </div>
        <div className="space-y-3">
          {budgetPlan.topPriorities.map((p, i) => (
            <div key={p.code} className="flex items-center gap-3">
              <span className="text-lg font-bold text-gray-300 w-5">#{i + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono font-semibold text-blue-700 text-sm">{p.code}</span>
                  <span className="text-sm text-gray-700">{p.name}</span>
                  <span className={`badge ${p.urgency > 0.55 ? 'badge-red' : p.urgency > 0.35 ? 'badge-yellow' : 'badge-blue'}`}>
                    {p.action.split(' — ')[0]}
                  </span>
                </div>
                <UrgencyBar urgency={p.urgency} />
              </div>
              <div className="text-right text-xs">
                <div className="text-gray-500">+{p.recommendedIncreasePct}%</div>
                <div className="font-semibold text-gray-800">{fmt.currency(p.recommendedAlloc)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
