'use client'
import { useEffect, useState } from 'react'

export default function ReportsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month')

  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  async function fetchAll(table: string, select = '*', filter = '') {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=${select}${filter}`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    })
    return res.json()
  }

  useEffect(() => {
    async function load() {
      const [users, jobs, apps] = await Promise.all([
        fetchAll('users', 'id,role,city,created_at'),
        fetchAll('jobs', 'id,status,city,job_type,created_at'),
        fetchAll('applications', 'id,status,applied_at'),
      ])

      // Shaharlari bo'yicha
      const cityCount: Record<string, number> = {}
      jobs.forEach((j: any) => { if (j.city) cityCount[j.city] = (cityCount[j.city] || 0) + 1 })
      const topCities = Object.entries(cityCount).sort((a, b) => b[1] - a[1]).slice(0, 5)

      // Ish turi bo'yicha
      const typeCount: Record<string, number> = {}
      jobs.forEach((j: any) => { const t = j.job_type || 'doimiy'; typeCount[t] = (typeCount[t] || 0) + 1 })

      // Ariza statuslari
      const appStatus: Record<string, number> = {}
      apps.forEach((a: any) => { appStatus[a.status] = (appStatus[a.status] || 0) + 1 })

      // Kunlik ro'yxatdan o'tish (oxirgi 7 kun)
      const days: Record<string, number> = {}
      for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        days[d.toLocaleDateString('uz-UZ')] = 0
      }
      users.forEach((u: any) => {
        const d = new Date(u.created_at).toLocaleDateString('uz-UZ')
        if (days[d] !== undefined) days[d]++
      })

      setData({ users, jobs, apps, topCities, typeCount, appStatus, days })
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="p-8 text-gray-500">Yuklanmoqda...</div>

  const maxDay = Math.max(...Object.values(data.days as Record<string, number>), 1)

  const typeLabels: Record<string, string> = {
    doimiy: 'Doimiy', kunlik: 'Kunlik', yarimstavka: 'Yarim stavka',
    masofaviy: 'Masofaviy', amaliyot: 'Amaliyot'
  }
  const statusLabels: Record<string, string> = {
    pending: 'Yangi', viewed: "Ko'rildi", accepted: 'Qabul', rejected: 'Rad'
  }
  const statusColors: Record<string, string> = {
    pending: 'bg-blue-500', viewed: 'bg-yellow-500', accepted: 'bg-green-500', rejected: 'bg-red-500'
  }

  const totalJobs = data.jobs.length || 1
  const totalApps = data.apps.length || 1

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white mb-1">Hisobotlar</h1>
      <p className="text-gray-500 text-sm mb-6">Platformaning tahliliy ma'lumotlari</p>

      {/* Umumiy raqamlar */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Foydalanuvchilar', value: data.users.length, color: 'text-blue-400' },
          { label: 'Vakansiyalar',     value: data.jobs.length,  color: 'text-orange-400' },
          { label: 'Arizalar',         value: data.apps.length,  color: 'text-pink-400' },
          { label: 'Faol vakansiyalar', value: data.jobs.filter((j: any) => j.status === 'active').length, color: 'text-green-400' },
        ].map((c, i) => (
          <div key={i} className="bg-gray-900 rounded-xl border border-gray-800 p-4">
            <p className={`text-3xl font-bold ${c.color}`}>{c.value}</p>
            <p className="text-gray-500 text-sm mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Oxirgi 7 kun */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h2 className="font-semibold text-white mb-4">Oxirgi 7 kunda ro'yxatdan o'tish</h2>
          <div className="flex items-end gap-2 h-32">
            {Object.entries(data.days).map(([day, count]: any) => (
              <div key={day} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs text-gray-500">{count}</span>
                <div
                  className="w-full bg-blue-600 rounded-t"
                  style={{ height: `${(count / maxDay) * 100}%`, minHeight: count > 0 ? '4px' : '2px' }}
                />
                <span className="text-xs text-gray-600" style={{ fontSize: '9px' }}>
                  {day.split('.').slice(0, 2).join('.')}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top shaharlar */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h2 className="font-semibold text-white mb-4">Top shaharlar (vakansiyalar)</h2>
          <div className="flex flex-col gap-3">
            {data.topCities.map(([city, count]: any) => (
              <div key={city}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">📍 {city}</span>
                  <span className="text-gray-400">{count} ta</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-1.5">
                  <div className="bg-orange-500 h-1.5 rounded-full"
                    style={{ width: `${(count / data.jobs.length) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Ish turi */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h2 className="font-semibold text-white mb-4">Ish turi bo'yicha</h2>
          <div className="flex flex-col gap-3">
            {Object.entries(data.typeCount).map(([type, count]: any) => (
              <div key={type}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">{typeLabels[type] || type}</span>
                  <span className="text-gray-400">{count} ta ({Math.round(count/totalJobs*100)}%)</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-1.5">
                  <div className="bg-purple-500 h-1.5 rounded-full"
                    style={{ width: `${(count / totalJobs) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ariza statuslari */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h2 className="font-semibold text-white mb-4">Arizalar holati</h2>
          <div className="flex flex-col gap-3">
            {Object.entries(data.appStatus).map(([status, count]: any) => (
              <div key={status}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">{statusLabels[status] || status}</span>
                  <span className="text-gray-400">{count} ta ({Math.round(count/totalApps*100)}%)</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-1.5">
                  <div className={`${statusColors[status] || 'bg-gray-500'} h-1.5 rounded-full`}
                    style={{ width: `${(count / totalApps) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
