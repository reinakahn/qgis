import React from 'react'
import { scoreBadge, complianceBadge } from '../utils/analytics.js'

export function ScoreBadge({ score }) {
  const color = scoreBadge(score)
  const cls = color === 'green'  ? 'badge-green'
            : color === 'yellow' ? 'badge-yellow'
            :                      'badge-red'
  return <span className={cls}>{score}</span>
}

export function ComplianceBadge({ rate }) {
  const color = complianceBadge(rate)
  const pct   = `${(rate * 100).toFixed(1)}%`
  const cls   = color === 'green'  ? 'badge-green'
              : color === 'yellow' ? 'badge-yellow'
              :                      'badge-red'
  return <span className={cls}>{pct}</span>
}

export function UrgencyBar({ urgency }) {
  const pct = Math.round(urgency * 100)
  const bg  = urgency > 0.55 ? 'bg-red-500'
            : urgency > 0.35 ? 'bg-yellow-400'
            : urgency > 0.20 ? 'bg-blue-400'
            :                  'bg-green-400'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
        <div className={`h-2 rounded-full ${bg}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-600 w-8 text-right">{pct}%</span>
    </div>
  )
}
