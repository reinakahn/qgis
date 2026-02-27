import React from 'react'

export default function StatCard({ label, value, sub, color = 'blue', icon: Icon }) {
  const colorMap = {
    blue:   'bg-blue-50 text-blue-700 border-blue-100',
    green:  'bg-green-50 text-green-700 border-green-100',
    yellow: 'bg-yellow-50 text-yellow-700 border-yellow-100',
    red:    'bg-red-50 text-red-700 border-red-100',
    purple: 'bg-purple-50 text-purple-700 border-purple-100',
  }
  const cls = colorMap[color] || colorMap.blue

  return (
    <div className={`card p-4 border ${cls.split(' ').at(-1)}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">{label}</p>
          <p className={`text-2xl font-bold ${cls.split(' ')[1]}`}>{value}</p>
          {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
        </div>
        {Icon && (
          <div className={`p-2 rounded-lg ${cls.split(' ')[0]}`}>
            <Icon size={20} className={cls.split(' ')[1]} />
          </div>
        )}
      </div>
    </div>
  )
}
