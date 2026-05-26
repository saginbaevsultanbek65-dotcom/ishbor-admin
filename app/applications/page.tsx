'use client'
import { useEffect, useState } from 'react'

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending:  { label: 'Yangi',      color: 'bg-blue-900 text-blue-300' },
  viewed:   { label: "Ko'rildi",   color: 'bg-yellow-900 text-yellow-300' },
  accepted: { label: 'Qabul',      color: 'bg-green-900 text-green-300' },
  rejected: { label: 'Rad etildi', color: 'bg-red-900 text-red-300' },
}

export default function ApplicationsPage() {
  const [apps, setApps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  useEffect(() => {
    fetch(`${SUPABASE_URL}/rest/v1/applications?select=*,job:jobs(title,city),user:users(phone,full_name)&order=applied_at.desc`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    })
      .then(r => r.json())
      .then(d => { setApps(Array.isArray(d) ? d : []); setLoading(false) })
  }, [])

  async function deleteApp(appId: string) {
    if (!confirm("Arizani o'chirishni tasdiqlaysizmi?")) return
    await fetch(`${SUPABASE_URL}/rest/v1/applications?id=eq.${appId}`, {
      method: 'DELETE',
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    })
    setApps(prev => prev.filter(a => a.id !== appId))
  }

  const filtered = apps.filter(a => {
    const matchFilter = filter === 'all' || a.status === filter
    const matchSearch = a.job?.title?.toLowerCase().includes(search.toLowerCase()) ||
      a.user?.phone?.includes(search) ||
      a.user?.full_name?.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white mb-1">Arizalar</h1>
      <p className="text-gray-500 text-sm mb-6">Jami: {apps.length} ta</p>

      <div className="flex gap-3 mb-4">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Vakansiya yoki foydalanuvchi..."
          className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
        <select value={filter} onChange={e => setFilter(e.target.value)}
          className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none">
          <option value="all">Hammasi</option>
          <option value="pending">Yangi</option>
          <option value="viewed">Ko'rildi</option>
          <option value="accepted">Qabul</option>
          <option value="rejected">Rad etildi</option>
        </select>
      </div>

      {loading ? <p className="text-gray-500">Yuklanmoqda...</p> : (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-800">
              <tr>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Ariza beruvchi</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Vakansiya</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Telefon</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Xat</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Status</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Sana</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(app => (
                <tr key={app.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                  <td className="px-4 py-3">
                    <p className="text-white font-medium">{app.user?.full_name || '—'}</p>
                    <p className="text-gray-500 text-xs">{app.user?.phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-white">{app.job?.title || '—'}</p>
                    <p className="text-gray-500 text-xs">{app.job?.city || ''}</p>
                  </td>
                  <td className="px-4 py-3">
                    {app.contact_phone
                      ? <a href={`tel:${app.contact_phone}`} className="text-blue-400 text-xs hover:underline">{app.contact_phone}</a>
                      : <span className="text-gray-600 text-xs">—</span>
                    }
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    {app.cover_note
                      ? <p className="text-gray-400 text-xs truncate">{app.cover_note}</p>
                      : <span className="text-gray-600 text-xs">—</span>
                    }
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_LABELS[app.status]?.color || 'bg-gray-800 text-gray-400'}`}>
                      {STATUS_LABELS[app.status]?.label || app.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {new Date(app.applied_at).toLocaleDateString('uz-UZ')}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => deleteApp(app.id)}
                      className="text-xs px-2 py-1 rounded-lg border border-red-800 text-red-400 hover:bg-red-900/30">
                      🗑
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="text-center text-gray-500 py-8">Hech narsa topilmadi</p>}
        </div>
      )}
    </div>
  )
}
