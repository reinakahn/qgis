import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, ReferenceLine,
  ScatterChart, Scatter, ZAxis,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ComposedChart, Area, Line, Legend,
} from 'recharts'
import { TrendingUp, AlertTriangle, DollarSign, Zap, Target, ChevronDown, ChevronUp } from 'lucide-react'
import { CITIES } from '../data/cities.js'
import { ALL_REPORTS, reportsByCity } from '../data/reports.js'
import { PROVISIONS } from '../data/provisions.js'
import { computeProvisionPriorities, computeCityBudgetPlan, computeCrossCity, fmt } from '../utils/analytics.js'
import StatCard from '../components/StatCard.jsx'
import { UrgencyBar, ScoreBadge } from '../components/ScoreBadge.jsx'

const URGENCY_COLOR = (u) => u > 0.55 ? '#ef4444' : u > 0.35 ? '#f59e0b' : u > 0.20 ? '#3b82f6' : '#10b981'
const CITY_COLORS   = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6']

export default function Analytics() {
  const navigate     = useNavigate()
  const [activeCity, setActiveCity]   = useState('springfield')
  const [expandedRow, setExpandedRow] = useState(null)

  const city     = CITIES.find(c => c.id === activeCity)
  const reports  = reportsByCity(activeCity)
  const plan     = computeCityBudgetPlan(activeCity, reports)
  const crossCityBenchmark = computeCrossCity(ALL_REPORTS, CITIES)

  // All cities budget summary
  const cityPlans = CITIES.map(c => {
    const reps = reportsByCity(c.id)
    return { city: c, plan: computeCityBudgetPlan(c.id, reps) }
  })

  // Urgency scatter data
  const scatterData = plan.priorities.map(p => ({
    x:    Math.round(p.complianceGap * 100),
    y:    Math.round(p.currentCompliance * 100),
    z:    p.currentAllocated / 100_000,
    code: p.code,
    name: p.name,
    urgency: p.urgency,
  }))

  // Recommended vs current comparison bar
  const budgetCompareData = plan.priorities.map(p => ({
    code:         p.code,
    Current:      p.currentAllocated,
    Recommended:  p.recommendedAlloc,
    Increase:     p.recommendedAlloc - p.currentAllocated,
    increasePct:  p.recommendedIncreasePct,
  }))

  // Cross-city benchmark radar for selected city
  const radarData = PROVISIONS.map(prov => {
    const bench = crossCityBenchmark.find(b => b.code === prov.code)
    const city  = bench?.cityData.find(c => c.cityId === activeCity)
    return {
      provision: prov.code,
      [city?.cityId ?? activeCity]: Math.round((city?.compliance ?? 0) * 100),
      'Best Practice': Math.round((bench?.benchmark?.compliance ?? 0) * 100),
      Average:         Math.round((bench?.avgCompliance ?? 0) * 100),
    }
  })

  // Time to resolution estimate
  function estimateYearsToFix(urgency, trendPenalty) {
    if (urgency < 0.20) return '<1'
    if (urgency < 0.35) return '1–2'
    if (urgency < 0.55) return '2–3'
    return trendPenalty > 0.1 ? '4+' : '3–4'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <TrendingUp size={22} className="text-blue-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics & Spending Recommendations</h1>
          <p className="text-sm text-gray-500">AI-driven budget prioritisation for next fiscal year based on 4 years of report data</p>
        </div>
      </div>

      {/* City selector */}
      <div className="flex gap-2 flex-wrap">
        {CITIES.map((c, i) => {
          const cp = cityPlans.find(x => x.city.id === c.id)
          return (
            <button key={c.id} onClick={() => setActiveCity(c.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all text-sm ${
                activeCity === c.id
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300'
              }`}>
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: CITY_COLORS[i] }} />
              {c.name}
              {cp?.plan.criticalCount > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                  activeCity === c.id ? 'bg-white/20 text-white' : 'bg-red-100 text-red-700'
                }`}>{cp.plan.criticalCount} critical</span>
              )}
            </button>
          )
        })}
      </div>

      {/* City-level budget overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Current Total Budget"   value={fmt.currency(plan.totalCurrent)}      sub="FY 2024 allocation" color="blue"   icon={DollarSign} />
        <StatCard label="Recommended Budget"      value={fmt.currency(plan.totalRecommended)}  sub="next fiscal year"   color="purple" icon={Target} />
        <StatCard label="Recommended Increase"    value={`+${plan.totalIncreasePct}%`}         sub={fmt.currency(plan.totalIncrease)} color={plan.totalIncreasePct > 10 ? 'red' : 'yellow'} icon={TrendingUp} />
        <StatCard label="Critical Provisions"     value={plan.criticalCount}                   sub="require immediate action" color={plan.criticalCount > 2 ? 'red' : plan.criticalCount > 0 ? 'yellow' : 'green'} icon={AlertTriangle} />
      </div>

      {/* Priority ranking table */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Zap size={16} className="text-yellow-500" />
            Provision Priority Rankings — {city?.name}
          </h3>
          <p className="text-xs text-gray-400">Sorted by urgency index · click row to expand detail</p>
        </div>
        <div className="space-y-1">
          {plan.priorities.map((p, i) => {
            const isExpanded = expandedRow === p.code
            return (
              <div key={p.code} className="border border-gray-100 rounded-lg overflow-hidden">
                <div
                  className="flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setExpandedRow(isExpanded ? null : p.code)}
                >
                  <span className="text-sm font-bold text-gray-300 w-5 text-center">#{i + 1}</span>
                  <span className="font-mono font-bold text-blue-700 text-sm w-12">{p.code}</span>
                  <span className="text-sm text-gray-700 flex-1 min-w-0 truncate">{p.name}</span>

                  <div className="w-32 hidden sm:block">
                    <UrgencyBar urgency={p.urgency} />
                  </div>

                  <span className={`badge text-xs hidden md:inline-flex ${
                    p.urgency > 0.55 ? 'badge-red' :
                    p.urgency > 0.35 ? 'badge-yellow' :
                    p.urgency > 0.20 ? 'badge-blue' : 'badge-green'
                  }`}>
                    {p.action.split(' — ')[0]}
                  </span>

                  <div className="text-right text-xs ml-2 hidden sm:block">
                    <div className="text-gray-400">+{p.recommendedIncreasePct}%</div>
                    <div className="font-semibold text-gray-800">{fmt.currency(p.recommendedAlloc)}</div>
                  </div>

                  <span className="text-gray-300 ml-2">
                    {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </span>
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-100 bg-gray-50 p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Urgency Breakdown</p>
                      <div className="space-y-0.5 text-xs">
                        <div className="flex justify-between"><span className="text-gray-500">Compliance gap</span><span className="font-medium">{(p.complianceGap * 100).toFixed(1)}%</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Utilisation gap</span><span className="font-medium">{(p.utilizationGap * 100).toFixed(1)}%</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Trend penalty</span><span className={`font-medium ${p.trendPenalty > 0 ? 'text-red-600' : 'text-green-600'}`}>{p.trendPenalty > 0 ? '↑ worsening' : '↓ improving'}</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Incident score</span><span className="font-medium">{(p.incidentScore * 100).toFixed(0)}%</span></div>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Budget Impact</p>
                      <div className="space-y-0.5 text-xs">
                        <div className="flex justify-between"><span className="text-gray-500">Current alloc.</span><span className="font-medium">{fmt.currency(p.currentAllocated)}</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Recommended</span><span className="font-semibold text-blue-700">{fmt.currency(p.recommendedAlloc)}</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Δ increase</span><span className="font-semibold text-green-700">+{fmt.currency(p.recommendedAlloc - p.currentAllocated)}</span></div>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Current Status</p>
                      <div className="space-y-0.5 text-xs">
                        <div className="flex justify-between"><span className="text-gray-500">Compliance</span><span className="font-medium">{fmt.pct(p.currentCompliance)}</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Score</span><ScoreBadge score={p.currentScore} /></div>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Recommended Action</p>
                      <p className="text-xs font-medium text-gray-800">{p.action}</p>
                      <p className="text-xs text-gray-500 mt-1">Est. time to resolve: <b>{estimateYearsToFix(p.urgency, p.trendPenalty)} yrs</b></p>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Budget comparison chart */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Current vs Recommended Allocation — {city?.name}</h3>
        <ResponsiveContainer width="100%" height={260}>
          <ComposedChart data={budgetCompareData} barCategoryGap="20%">
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="code" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={v => `$${(v/1e6).toFixed(1)}M`} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v, n) => [fmt.currency(v), n]} />
            <Legend />
            <Bar dataKey="Current"     fill="#93c5fd" radius={[2,2,0,0]} />
            <Bar dataKey="Recommended" fill="#3b82f6" radius={[2,2,0,0]} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Charts row: radar + scatter */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar vs benchmark */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Compliance vs Best Practice & Average — {city?.name}</h3>
          <p className="text-xs text-gray-400 mb-3">Gap between city and best-practice benchmark reveals improvement opportunities</p>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="65%">
              <PolarGrid />
              <PolarAngleAxis dataKey="provision" tick={{ fontSize: 10 }} />
              <PolarRadiusAxis angle={30} domain={[50, 100]} tick={{ fontSize: 9 }} />
              <Radar name={city?.name}      dataKey={activeCity}       stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
              <Radar name="Best Practice"   dataKey="Best Practice"    stroke="#10b981" fill="#10b981" fillOpacity={0.1} />
              <Radar name="All-City Avg"    dataKey="Average"          stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.05} strokeDasharray="4 2" />
              <Legend />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Scatter: compliance gap vs urgency */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Compliance vs Urgency Matrix — {city?.name}</h3>
          <p className="text-xs text-gray-400 mb-3">Bubble size = allocation. Bottom-right = highest priority for investment.</p>
          <ResponsiveContainer width="100%" height={280}>
            <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="x" name="Compliance Gap %" unit="%" tick={{ fontSize: 11 }}
                label={{ value: 'Compliance Gap %', position: 'insideBottom', offset: -10, fontSize: 11 }} />
              <YAxis dataKey="y" name="Current Compliance" unit="%" domain={[40, 100]} tick={{ fontSize: 11 }}
                label={{ value: 'Compliance %', angle: -90, position: 'insideLeft', fontSize: 11 }} />
              <ZAxis dataKey="z" range={[100, 600]} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }}
                content={({ payload }) => {
                  if (!payload?.length) return null
                  const d = payload[0].payload
                  return (
                    <div className="bg-white border border-gray-200 rounded p-2 text-xs shadow">
                      <p className="font-semibold">{d.code} — {d.name}</p>
                      <p>Compliance: {d.y}%</p>
                      <p>Gap: {d.x}%</p>
                      <p>Urgency: {Math.round(d.urgency * 100)}%</p>
                    </div>
                  )
                }} />
              <Scatter data={scatterData} shape={(props) => {
                const { cx, cy, payload } = props
                return (
                  <g>
                    <circle cx={cx} cy={cy} r={Math.max(8, payload.z * 0.6)}
                      fill={URGENCY_COLOR(payload.urgency)} fillOpacity={0.7} stroke="#fff" strokeWidth={1.5} />
                    <text x={cx} y={cy + 1} textAnchor="middle" fill="#fff" fontSize={9} fontWeight="bold">
                      {payload.code}
                    </text>
                  </g>
                )
              }} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* All-city comparison table */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Budget Plan Summary — All Cities</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-gray-500 border-b border-gray-100">
                <th className="text-left pb-2 font-medium">City</th>
                <th className="text-right pb-2 font-medium">Current Budget</th>
                <th className="text-right pb-2 font-medium">Recommended</th>
                <th className="text-right pb-2 font-medium">Δ Increase</th>
                <th className="text-right pb-2 font-medium">Δ %</th>
                <th className="text-right pb-2 font-medium">Critical</th>
                <th className="text-left pb-2 pl-4 font-medium">Top Priority</th>
              </tr>
            </thead>
            <tbody>
              {cityPlans.map(({ city: c, plan: cp }, i) => (
                <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer"
                  onClick={() => { setActiveCity(c.id); navigate('/analytics') }}>
                  <td className="py-2 font-medium">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ background: CITY_COLORS[i] }} />
                      {c.name}
                    </div>
                  </td>
                  <td className="py-2 text-right text-gray-600">{fmt.currency(cp.totalCurrent)}</td>
                  <td className="py-2 text-right text-blue-700 font-medium">{fmt.currency(cp.totalRecommended)}</td>
                  <td className="py-2 text-right text-green-700 font-medium">+{fmt.currency(cp.totalIncrease)}</td>
                  <td className="py-2 text-right">
                    <span className={`font-semibold ${cp.totalIncreasePct > 15 ? 'text-red-600' : cp.totalIncreasePct > 8 ? 'text-yellow-600' : 'text-green-600'}`}>
                      +{cp.totalIncreasePct}%
                    </span>
                  </td>
                  <td className="py-2 text-right">
                    <span className={`font-semibold ${cp.criticalCount > 2 ? 'text-red-600' : cp.criticalCount > 0 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {cp.criticalCount}
                    </span>
                  </td>
                  <td className="py-2 pl-4">
                    <span className="font-mono text-blue-700 font-semibold text-xs">{cp.topPriorities[0]?.code}</span>
                    <span className="text-gray-500 text-xs ml-1.5">{cp.topPriorities[0]?.name}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Methodology note */}
      <div className="card p-4 bg-gray-50 border-gray-200">
        <p className="text-xs font-semibold text-gray-600 mb-2">Methodology</p>
        <p className="text-xs text-gray-500 leading-relaxed">
          The urgency index is a weighted composite of four signals: <b>compliance gap</b> (40%) — distance from perfect
          compliance; <b>utilisation gap</b> (20%) — unspent budget proportion; <b>compliance trend</b> (25%) — worsening
          multi-year trajectory increases urgency; <b>incident density</b> (15%) — number of deficiency reports filed.
          Recommended allocations apply up to a +35% budget increase proportional to urgency. Cities should treat these
          as directional guidance to be validated against local conditions.
        </p>
      </div>
    </div>
  )
}
