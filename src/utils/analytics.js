/**
 * Analytics engine — produces spending recommendations and priority rankings
 * for each city based on its historical annual report data.
 */

import { PROVISIONS } from '../data/provisions.js'

// Weight factors for the priority score
const W_COMPLIANCE   = 0.40   // compliance gap is the most critical driver
const W_UTILIZATION  = 0.20   // under-utilised budgets suggest delivery problems
const W_TREND        = 0.25   // negative trend amplifies urgency
const W_INCIDENTS    = 0.15   // outstanding deficiencies

/**
 * Computes a normalised "urgency index" per provision for a city.
 * Higher = more urgent to increase / improve spending.
 * Returns array sorted by urgency descending.
 */
export function computeProvisionPriorities(reports) {
  if (!reports || reports.length === 0) return []
  const sorted = [...reports].sort((a, b) => a.year - b.year)
  const latest = sorted.at(-1)

  return PROVISIONS.map(provision => {
    const code = provision.code

    // Extract per-year provision data
    const history = sorted.map(r => {
      const p = r.provisions.find(x => x.code === code)
      return p ? { year: r.year, ...p } : null
    }).filter(Boolean)

    if (history.length === 0) return null

    const latestProv = latest.provisions.find(p => p.code === code) || history.at(-1)

    // 1. Compliance gap — distance below perfect
    const complianceGap = 1 - latestProv.compliance   // 0 = perfect, 1 = total failure

    // 2. Utilisation gap — unused budget capacity
    const util = latestProv.spent / latestProv.allocated
    const utilizationGap = Math.max(0, 1 - util)      // 0 = fully spent, positive = under-spent

    // 3. Trend — slope of compliance over history (negative = worsening)
    let trendPenalty = 0
    if (history.length >= 2) {
      const first = history[0].compliance
      const last  = history.at(-1).compliance
      const slope = (last - first) / (history.length - 1)
      // Positive slope = improving (reduces urgency), negative = worsening (increases urgency)
      trendPenalty = Math.max(-0.3, Math.min(0.3, -slope * 2))
    }

    // 4. Incident normalisation (0-1, higher = more incidents)
    const maxIncidents = 10
    const incidentScore = Math.min(latestProv.incidents / maxIncidents, 1)

    // Composite urgency (0-1)
    const urgency = Math.min(1, Math.max(0,
      W_COMPLIANCE  * complianceGap   +
      W_UTILIZATION * utilizationGap  +
      W_TREND       * trendPenalty    +
      W_INCIDENTS   * incidentScore
    ))

    // Recommended budget change
    const currentAlloc = latestProv.allocated
    const recommendedIncreasePct = Math.round(urgency * 35)  // up to +35%
    const recommendedAlloc = Math.round(currentAlloc * (1 + recommendedIncreasePct / 100))

    // Determine action category
    let action
    if (urgency > 0.55)      action = 'Critical — Increase immediately'
    else if (urgency > 0.35) action = 'Important — Moderate increase'
    else if (urgency > 0.20) action = 'Monitor — Small adjustment'
    else                     action = 'Maintain — Performing well'

    return {
      code,
      name:               provision.name,
      category:           provision.category,
      urgency:            +urgency.toFixed(3),
      complianceGap:      +complianceGap.toFixed(3),
      utilizationGap:     +utilizationGap.toFixed(3),
      trendPenalty:       +trendPenalty.toFixed(3),
      incidentScore:      +incidentScore.toFixed(3),
      currentCompliance:  latestProv.compliance,
      currentScore:       latestProv.score,
      currentAllocated:   currentAlloc,
      recommendedAlloc,
      recommendedIncreasePct,
      action,
      history,
    }
  }).filter(Boolean).sort((a, b) => b.urgency - a.urgency)
}

/**
 * For each city: return total current allocation vs total recommended allocation
 * and the top 3 priority provisions.
 */
export function computeCityBudgetPlan(cityId, reports) {
  const priorities = computeProvisionPriorities(reports)
  const totalCurrent     = priorities.reduce((s, p) => s + p.currentAllocated, 0)
  const totalRecommended = priorities.reduce((s, p) => s + p.recommendedAlloc, 0)
  return {
    cityId,
    priorities,
    totalCurrent,
    totalRecommended,
    totalIncrease:    totalRecommended - totalCurrent,
    totalIncreasePct: +((totalRecommended / totalCurrent - 1) * 100).toFixed(1),
    topPriorities:    priorities.slice(0, 3),
    criticalCount:    priorities.filter(p => p.urgency > 0.55).length,
  }
}

/**
 * Cross-city benchmark: for each provision, rank cities by compliance
 * and identify the city performing best (benchmark).
 */
export function computeCrossCity(allReports, cities) {
  return PROVISIONS.map(provision => {
    const code = provision.code
    const cityData = cities.map(city => {
      const reports = allReports.filter(r => r.cityId === city.id).sort((a, b) => a.year - b.year)
      const latest  = reports.at(-1)
      const prov    = latest?.provisions.find(p => p.code === code)
      if (!prov) return null
      return {
        cityId:     city.id,
        cityName:   city.name,
        compliance: prov.compliance,
        score:      prov.score,
        allocated:  prov.allocated,
        spent:      prov.spent,
      }
    }).filter(Boolean).sort((a, b) => b.compliance - a.compliance)

    const avg = cityData.reduce((s, c) => s + c.compliance, 0) / cityData.length
    return {
      code,
      name:      provision.name,
      category:  provision.category,
      cityData,
      avgCompliance: +avg.toFixed(3),
      benchmark: cityData[0],
      laggard:   cityData.at(-1),
    }
  })
}

export function scoreBadge(score) {
  if (score >= 85) return 'green'
  if (score >= 70) return 'yellow'
  return 'red'
}

export function complianceBadge(rate) {
  if (rate >= 0.88) return 'green'
  if (rate >= 0.75) return 'yellow'
  return 'red'
}

export const fmt = {
  currency: (n) => new Intl.NumberFormat('en-US', { style:'currency', currency:'USD', maximumFractionDigits:0 }).format(n),
  pct:      (n) => `${(n * 100).toFixed(1)}%`,
  num:      (n) => new Intl.NumberFormat('en-US').format(n),
}
