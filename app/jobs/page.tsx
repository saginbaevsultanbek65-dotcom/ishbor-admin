'use client'
import { useEffect, useState } from 'react'

export default function JobsPage() {
  const [jobs, setJobs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  useEffect(() => {
    fetch(`${SUPABASE_URL}/rest/v1/jobs?select=*,company:companies(name)&order=created_at.desc`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    })
      .then(r => r.json())
      .then(d => { setJobs(d); setLoading(false) })
  }, [])

  async function changeStatus(jobId: string, status: string) {
    await fetch(`${SUPABASE_URL}/rest/v1/jobs?id=eq.${jobId}`, {
      method: 'PATCH',
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
      body: JSON.stringify({ status })
    })
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status } : j))
  }

  async function deleteJob(jobId: string) {
    if (!confirm("Vakansiyani o'chirishni tasdiqlaysizmi?")) return
    await fetch(`${SUPABASE_URL}/rest/v1/jobs?id=eq.${jobId}`, {
      method: 'DELETE',
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    })
    setJobs(prev => prev.filter(j => j.id !== jobId))
  }

  const filtered = jobs.filter(j => {
    const matchSearch = j.title?.toLowerCase().includes(search.toLowerCase()) || j.company?.name?.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || j.status === filter
    return matchSearch && matchFilter
  })

  const statusColors: Record<string, string> = {
    active: 'bg-green-900 text-green-300',
    paused: 'bg-yellow-900 text-yellow-300',
    closed: 'bg-gray-800 text-gray-400',
  }
  const statusLabels: Record<string, string> = { active: 'Faol', paused: 'Pauza', closed: 'Yopiq' }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white mb-1">Vakansiyalar</h1>
      <p className="text-gray-500 text-sm mb-6">Jami: {jobs.length} ta</p>

      <div className="flex gap-3 mb-4">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Vakansiya yoki kompaniya..."
          className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
        <select value={filter} onChange={e => setFilter(e.target.value)}
          className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none">
          <option value="all">Hammasi</option>
          <option value="active">Faol</option>
          <option value="paused">Pauza</option>
          <option value="closed">Yopiq</option>
        </select>
      </div>

      {loading ? <p className="text-gray-500">Yuklanmoqda...</p> : (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-800">
              <tr>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Vakansiya</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Kompaniya</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Shahar</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Turi</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Status</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Sana</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(job => (
                <tr key={job.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                  <td className="px-4 py-3 font-medium text-white">{job.title}</td>
                  <td className="px-4 py-3 text-gray-400">{job.company?.name || '—'}</td>
                  <td className="px-4 py-3 text-gray-400">{job.city || '—'}</td>
                  <td className="px-4 py-3 text-gray-400">{job.job_type || 'doimiy'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[job.status]}`}>
                      {statusLabels[job.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {new Date(job.created_at).toLocaleDateString('uz-UZ')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {job.status !== 'active' && (
                        <button onClick={() => changeStatus(job.id, 'active')}
                          className="text-xs px-2 py-1 rounded-lg border border-green-700 text-green-400 hover:bg-green-900/30">
                          Faollashtirish
                        </button>
                      )}
                      {job.status === 'active' && (
                        <button onClick={() => changeStatus(job.id, 'closed')}
                          className="text-xs px-2 py-1 rounded-lg border border-yellow-700 text-yellow-400 hover:bg-yellow-900/30">
                          Yopish
                        </button>
                      )}
                      <button onClick={() => deleteJob(job.id)}
                        className="text-xs px-2 py-1 rounded-lg border border-red-800 text-red-400 hover:bg-red-900/30">
                        🗑
                      </button>
                    </div>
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
