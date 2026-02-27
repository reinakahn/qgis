/**
 * Annual report data for each city across 4 fiscal years (2021-2024).
 *
 * Each provision entry contains:
 *   allocated  – budget allocated (dollars)
 *   spent      – actual expenditure
 *   compliance – 0-1 compliance score against the provision's requirements
 *   incidents  – number of compliance incidents / deficiencies reported
 *   score      – composite performance score 0-100 (higher = better)
 *   notes      – narrative flag (empty string means no issues)
 */

const seed = (base, variance) => Math.round(base * (1 + (Math.random() * variance * 2 - variance)))

function makeProvisions(template, yearFactor = 1) {
  return template.map(t => {
    const allocated = Math.round(t.allocated * yearFactor)
    const spendRatio = t.spendRatio + (Math.random() * 0.1 - 0.05)
    const spent      = Math.round(allocated * Math.min(Math.max(spendRatio, 0.55), 1.08))
    const compliance = Math.min(1, Math.max(0.45, t.compliance + (Math.random() * 0.1 - 0.05)))
    const score      = Math.round(compliance * 50 + (spent / allocated) * 30 + t.baseScore * 0.2)
    return {
      code:       t.code,
      allocated,
      spent,
      compliance: +compliance.toFixed(3),
      incidents:  Math.max(0, Math.round(t.incidents * (1 - compliance + 0.5))),
      score:      Math.min(100, Math.max(0, score)),
      notes:      score < 55 ? t.weakNote : '',
    }
  })
}

// ─── City templates ──────────────────────────────────────────────────────────

const SPRINGFIELD_TPL = [
  { code:'C.1',  allocated:4_200_000, spendRatio:0.97, compliance:0.91, incidents:1, baseScore:88, weakNote:'Reserve fund below statutory minimum.' },
  { code:'C.2',  allocated:1_800_000, spendRatio:0.82, compliance:0.78, incidents:4, baseScore:74, weakNote:'Missed recycling diversion target by 12%.' },
  { code:'C.3',  allocated:9_500_000, spendRatio:1.03, compliance:0.85, incidents:2, baseScore:82, weakNote:'Bridge inspection overdue on Route 9.' },
  { code:'C.4',  allocated:3_100_000, spendRatio:0.94, compliance:0.87, incidents:2, baseScore:84, weakNote:'' },
  { code:'C.5',  allocated:2_600_000, spendRatio:0.91, compliance:0.82, incidents:3, baseScore:78, weakNote:'After-school seats below enrollment target.' },
  { code:'C.6',  allocated:5_800_000, spendRatio:0.99, compliance:0.93, incidents:1, baseScore:90, weakNote:'' },
  { code:'C.7',  allocated:2_200_000, spendRatio:0.74, compliance:0.64, incidents:6, baseScore:60, weakNote:'Affordable housing unit delivery 31% below target.' },
  { code:'C.8',  allocated:3_700_000, spendRatio:0.88, compliance:0.80, incidents:3, baseScore:76, weakNote:'Bus service frequency below minimum standard.' },
  { code:'C.9',  allocated:1_500_000, spendRatio:0.78, compliance:0.72, incidents:5, baseScore:68, weakNote:'Business retention rate declining for 2nd year.' },
  { code:'C.10', allocated:6_400_000, spendRatio:1.01, compliance:0.90, incidents:2, baseScore:87, weakNote:'' },
]

const RIVERSIDE_TPL = [
  { code:'C.1',  allocated:11_000_000, spendRatio:0.98, compliance:0.94, incidents:1, baseScore:92, weakNote:'' },
  { code:'C.2',  allocated:5_200_000,  spendRatio:0.91, compliance:0.86, incidents:2, baseScore:83, weakNote:'Air quality monitoring station offline Q3.' },
  { code:'C.3',  allocated:22_000_000, spendRatio:1.05, compliance:0.80, incidents:4, baseScore:78, weakNote:'Major arterial repaving behind schedule.' },
  { code:'C.4',  allocated:8_400_000,  spendRatio:0.96, compliance:0.91, incidents:1, baseScore:89, weakNote:'' },
  { code:'C.5',  allocated:7_100_000,  spendRatio:0.93, compliance:0.88, incidents:2, baseScore:85, weakNote:'' },
  { code:'C.6',  allocated:15_000_000, spendRatio:1.00, compliance:0.95, incidents:1, baseScore:93, weakNote:'' },
  { code:'C.7',  allocated:9_000_000,  spendRatio:0.85, compliance:0.78, incidents:4, baseScore:75, weakNote:'Inclusionary zoning compliance below 80% threshold.' },
  { code:'C.8',  allocated:12_500_000, spendRatio:0.97, compliance:0.90, incidents:2, baseScore:88, weakNote:'' },
  { code:'C.9',  allocated:6_300_000,  spendRatio:0.89, compliance:0.85, incidents:3, baseScore:82, weakNote:'' },
  { code:'C.10', allocated:18_000_000, spendRatio:1.02, compliance:0.92, incidents:2, baseScore:90, weakNote:'' },
]

const OAKWOOD_TPL = [
  { code:'C.1',  allocated:1_900_000, spendRatio:0.95, compliance:0.88, incidents:2, baseScore:85, weakNote:'' },
  { code:'C.2',  allocated:720_000,   spendRatio:0.70, compliance:0.62, incidents:7, baseScore:58, weakNote:'Wastewater treatment violations filed by state EPA.' },
  { code:'C.3',  allocated:3_800_000, spendRatio:1.07, compliance:0.75, incidents:5, baseScore:72, weakNote:'Water main replacement project 2 years overdue.' },
  { code:'C.4',  allocated:1_200_000, spendRatio:0.88, compliance:0.80, incidents:3, baseNote:77, baseScore:77, weakNote:'Clinic staffing shortfall.' },
  { code:'C.5',  allocated:1_100_000, spendRatio:0.85, compliance:0.77, incidents:4, baseScore:73, weakNote:'' },
  { code:'C.6',  allocated:2_400_000, spendRatio:0.98, compliance:0.91, incidents:1, baseScore:89, weakNote:'' },
  { code:'C.7',  allocated:800_000,   spendRatio:0.65, compliance:0.55, incidents:9, baseScore:50, weakNote:'Housing trust fund depleted; no units delivered.' },
  { code:'C.8',  allocated:1_600_000, spendRatio:0.80, compliance:0.72, incidents:5, baseScore:68, weakNote:'Paratransit service complaints above threshold.' },
  { code:'C.9',  allocated:600_000,   spendRatio:0.72, compliance:0.66, incidents:6, baseScore:62, weakNote:'Unemployment rate above regional average.' },
  { code:'C.10', allocated:2_800_000, spendRatio:0.99, compliance:0.87, incidents:2, baseScore:84, weakNote:'' },
]

const LAKESIDE_TPL = [
  { code:'C.1',  allocated:3_100_000, spendRatio:0.96, compliance:0.92, incidents:1, baseScore:90, weakNote:'' },
  { code:'C.2',  allocated:2_400_000, spendRatio:0.93, compliance:0.90, incidents:1, baseScore:88, weakNote:'' },
  { code:'C.3',  allocated:7_200_000, spendRatio:0.99, compliance:0.86, incidents:2, baseScore:84, weakNote:'' },
  { code:'C.4',  allocated:2_600_000, spendRatio:0.95, compliance:0.91, incidents:1, baseScore:89, weakNote:'' },
  { code:'C.5',  allocated:2_100_000, spendRatio:0.90, compliance:0.85, incidents:2, baseScore:83, weakNote:'' },
  { code:'C.6',  allocated:4_400_000, spendRatio:1.00, compliance:0.94, incidents:1, baseScore:92, weakNote:'' },
  { code:'C.7',  allocated:3_300_000, spendRatio:0.88, compliance:0.82, incidents:3, baseScore:80, weakNote:'Waiting list for subsidised units exceeds 200 households.' },
  { code:'C.8',  allocated:5_000_000, spendRatio:0.97, compliance:0.91, incidents:1, baseScore:89, weakNote:'' },
  { code:'C.9',  allocated:2_000_000, spendRatio:0.86, compliance:0.83, incidents:2, baseScore:81, weakNote:'' },
  { code:'C.10', allocated:5_500_000, spendRatio:1.01, compliance:0.93, incidents:1, baseScore:91, weakNote:'' },
]

const MAPLEWOOD_TPL = [
  { code:'C.1',  allocated:1_100_000, spendRatio:0.97, compliance:0.90, incidents:1, baseScore:88, weakNote:'' },
  { code:'C.2',  allocated:640_000,   spendRatio:0.84, compliance:0.79, incidents:3, baseScore:75, weakNote:'Lead paint remediation program underfunded.' },
  { code:'C.3',  allocated:2_100_000, spendRatio:1.02, compliance:0.82, incidents:3, baseScore:79, weakNote:'' },
  { code:'C.4',  allocated:900_000,   spendRatio:0.91, compliance:0.84, incidents:2, baseScore:81, weakNote:'' },
  { code:'C.5',  allocated:850_000,   spendRatio:0.88, compliance:0.81, incidents:3, baseScore:78, weakNote:'' },
  { code:'C.6',  allocated:1_600_000, spendRatio:0.99, compliance:0.92, incidents:1, baseScore:90, weakNote:'' },
  { code:'C.7',  allocated:750_000,   spendRatio:0.71, compliance:0.67, incidents:6, baseScore:63, weakNote:'Affordable units below 15% inclusionary target.' },
  { code:'C.8',  allocated:1_200_000, spendRatio:0.86, compliance:0.78, incidents:4, baseScore:74, weakNote:'No protected bike lanes delivered in FY.' },
  { code:'C.9',  allocated:480_000,   spendRatio:0.75, compliance:0.70, incidents:5, baseScore:66, weakNote:'Downtown vacancy rate increasing.' },
  { code:'C.10', allocated:2_000_000, spendRatio:1.00, compliance:0.91, incidents:1, baseScore:89, weakNote:'' },
]

// ─── Assemble multi-year reports ─────────────────────────────────────────────

function buildReports(cityId, template, baseYear = 2021) {
  return [0, 1, 2, 3].map(offset => {
    const year = baseYear + offset
    const growthFactor = 1 + offset * 0.025  // ~2.5% budget growth per year
    const provisions = makeProvisions(template, growthFactor)
    const totalAllocated = provisions.reduce((s, p) => s + p.allocated, 0)
    const totalSpent     = provisions.reduce((s, p) => s + p.spent, 0)
    const avgCompliance  = +(provisions.reduce((s, p) => s + p.compliance, 0) / provisions.length).toFixed(3)
    const avgScore       = Math.round(provisions.reduce((s, p) => s + p.score, 0) / provisions.length)
    return {
      id:             `${cityId}-${year}`,
      cityId,
      year,
      provisions,
      totalAllocated,
      totalSpent,
      utilizationRate: +(totalSpent / totalAllocated).toFixed(3),
      avgCompliance,
      avgScore,
    }
  })
}

export const ALL_REPORTS = [
  ...buildReports('springfield', SPRINGFIELD_TPL),
  ...buildReports('riverside',   RIVERSIDE_TPL),
  ...buildReports('oakwood',     OAKWOOD_TPL),
  ...buildReports('lakeside',    LAKESIDE_TPL),
  ...buildReports('maplewood',   MAPLEWOOD_TPL),
]

// Convenience helpers
export const reportsByCity = (cityId) => ALL_REPORTS.filter(r => r.cityId === cityId).sort((a, b) => a.year - b.year)
export const latestReport  = (cityId) => reportsByCity(cityId).at(-1)
export const reportByYear  = (cityId, year) => ALL_REPORTS.find(r => r.cityId === cityId && r.year === year)
export const YEARS = [2021, 2022, 2023, 2024]
