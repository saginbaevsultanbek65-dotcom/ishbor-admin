'use client'
import { useEffect, useState } from 'react'

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  async function fetchCount(table: string, filter = '') {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=id${filter}`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}`, 'Prefer': 'count=exact', 'Range': '0-0' }
    })
    const count = res.headers.get('content-range')?.split('/')[1] || '0'
    return parseInt(count)
  }

  useEffect(() => {
    async function load() {
      const today = new Date().toISOString().split('T')[0]
      const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]

      const [
        total_users, seekers, employers,
        total_jobs, active_jobs,
        total_applications,
        today_users, today_jobs, today_apps,
        month_users, month_jobs,
      ] = await Promise.all([
        fetchCount('users'),
        fetchCount('users', '&role=eq.seeker'),
        fetchCount('users', '&role=eq.employer'),
        fetchCount('jobs'),
        fetchCount('jobs', '&status=eq.active'),
        fetchCount('applications'),
        fetchCount('users', `&created_at=gte.${today}`),
        fetchCount('jobs', `&created_at=gte.${today}`),
        fetchCount('applications', `&applied_at=gte.${today}`),
        fetchCount('users', `&created_at=gte.${monthStart}`),
        fetchCount('jobs', `&created_at=gte.${monthStart}`),
      ])

      setStats({ total_users, seekers, employers, total_jobs, active_jobs, total_applications, today_users, today_jobs, today_apps, month_users, month_jobs })
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="p-8 text-gray-500">Yuklanmoqda...</div>

  const cards = [
    { label: 'Jami foydalanuvchilar', value: stats.total_users, icon: '👥', sub: `Bugun +${stats.today_users}`, color: 'border-blue-500' },
    { label: 'Ish izlovchilar',       value: stats.seekers,      icon: '💼', sub: '',                          color: 'border-green-500' },
    { label: 'Ish beruvchilar',       value: stats.employers,    icon: '🏢', sub: '',                          color: 'border-purple-500' },
    { label: 'Jami vakansiyalar',     value: stats.total_jobs,   icon: '📋', sub: `Bugun +${stats.today_jobs}`, color: 'border-orange-500' },
    { label: 'Faol vakansiyalar',     value: stats.active_jobs,  icon: '🟢', sub: '',                          color: 'border-emerald-500' },
    { label: 'Jami arizalar',         value: stats.total_applications, icon: '📨', sub: `Bugun +${stats.today_apps}`, color: 'border-pink-500' },
  ]

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
      <p className="text-gray-500 text-sm mb-6">Platformaning umumiy holati</p>

      {/* Kartalar */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {cards.map((c, i) => (
          <div key={i} className={`bg-gray-900 rounded-xl border-l-4 ${c.color} p-4`}>
            <div className="flex justify-between items-start mb-3">
              <span className="text-2xl">{c.icon}</span>
              {c.sub && <span className="text-xs text-green-400">{c.sub}</span>}
            </div>
            <p className="text-3xl font-bold text-white">{c.value}</p>
            <p className="text-sm text-gray-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Bu oy */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h2 className="font-semibold text-white mb-4">Bu oy statistika</h2>
          <div className="flex flex-col gap-3">
            <div className="flex justify-between">
              <span className="text-gray-400 text-sm">Yangi foydalanuvchilar</span>
              <span className="text-blue-400 font-semibold">+{stats.month_users}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 text-sm">Yangi vakansiyalar</span>
              <span className="text-orange-400 font-semibold">+{stats.month_jobs}</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h2 className="font-semibold text-white mb-4">Tezkor havolalar</h2>
          <div className="flex flex-col gap-2">
            <a href="/users" className="text-blue-400 text-sm hover:text-blue-300">→ Foydalanuvchilar</a>
            <a href="/jobs" className="text-blue-400 text-sm hover:text-blue-300">→ Vakansiyalar</a>
            <a href="/applications" className="text-blue-400 text-sm hover:text-blue-300">→ Arizalar</a>
            <a href="/reports" className="text-blue-400 text-sm hover:text-blue-300">→ Hisobotlar</a>
          </div>
        </div>
      </div>
    </div>
  )
}
