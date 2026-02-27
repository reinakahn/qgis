/**
 * Provision definitions — each "clause" that cities must fund and comply with.
 */
export const PROVISIONS = [
  { code: 'C.1',  name: 'Budget Management',         category: 'Finance',         description: 'Fiscal planning, auditing, and reserve fund maintenance requirements.' },
  { code: 'C.2',  name: 'Environmental Compliance',  category: 'Environment',     description: 'Emissions controls, waste management, green-space maintenance, and sustainability targets.' },
  { code: 'C.3',  name: 'Infrastructure Development',category: 'Infrastructure',  description: 'Roads, bridges, utilities, and public works capital improvement projects.' },
  { code: 'C.4',  name: 'Public Health Services',    category: 'Health',          description: 'Community health programs, clinic support, and epidemic/emergency preparedness.' },
  { code: 'C.5',  name: 'Education Programs',        category: 'Education',       description: 'K-12 support funding, after-school programs, and adult education initiatives.' },
  { code: 'C.6',  name: 'Emergency Services',        category: 'Safety',          description: 'Fire, EMS, and disaster-response staffing and equipment funding.' },
  { code: 'C.7',  name: 'Housing & Development',     category: 'Housing',         description: 'Affordable housing incentives, zoning reform, and community development grants.' },
  { code: 'C.8',  name: 'Transportation',            category: 'Infrastructure',  description: 'Public transit, bike infrastructure, traffic management, and road safety.' },
  { code: 'C.9',  name: 'Economic Development',      category: 'Economy',         description: 'Business attraction, workforce training, and small-business support programs.' },
  { code: 'C.10', name: 'Public Safety',             category: 'Safety',          description: 'Law enforcement operations, crime prevention, and community policing.' },
]

export const PROVISION_MAP = Object.fromEntries(PROVISIONS.map(p => [p.code, p]))

export const CATEGORIES = [...new Set(PROVISIONS.map(p => p.category))]
