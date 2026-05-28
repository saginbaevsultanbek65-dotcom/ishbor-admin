'use client'
import { useEffect, useState } from 'react'

const POSITIONS = [
  { value: 'home', label: '🏠 Bosh sahifa' },
  { value: 'jobs', label: '💼 Vakansiyalar' },
  { value: 'sidebar', label: '📌 Yon panel' },
]

export default function AdsPage() {
  const [ads, setAds] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    title: '', description: '', image_url: '',
    link_url: '', position: 'home', ends_at: ''
  })

  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  const adminId = typeof window !== 'undefined'
    ? JSON.parse(localStorage.getItem('ishbor_admin') || '{}').id : ''

  useEffect(() => { loadAds() }, [])

  async function loadAds() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/ads?select=*&order=created_at.desc`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    })
    const data = await res.json()
    setAds(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  async function createAd() {
    if (!form.title || !form.link_url) return
    setSaving(true)
    await fetch(`${SUPABASE_URL}/rest/v1/ads`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json', 'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        title: form.title,
        description: form.description || null,
        image_url: form.image_url || null,
        link_url: form.link_url,
        position: form.position,
        ends_at: form.ends_at || null,
        is_active: true,
      })
    })
    setSaving(false)
    setShowForm(false)
    setForm({ title:'', description:'', image_url:'', link_url:'', position:'home', ends_at:'' })
    loadAds()
  }

  async function toggleActive(adId: string, isActive: boolean) {
    await fetch(`${SUPABASE_URL}/rest/v1/ads?id=eq.${adId}`, {
      method: 'PATCH',
      headers: {
        'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ is_active: !isActive })
    })
    setAds(prev => prev.map(a => a.id === adId ? { ...a, is_active: !isActive } : a))
  }

  async function deleteAd(adId: string) {
    if (!confirm("Reklamani o'chirishni tasdiqlaysizmi?")) return
    await fetch(`${SUPABASE_URL}/rest/v1/ads?id=eq.${adId}`, {
      method: 'DELETE',
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    })
    setAds(prev => prev.filter(a => a.id !== adId))
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Reklamalar</h1>
          <p className="text-gray-500 text-sm mt-0.5">Jami: {ads.length} ta</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition">
          {showForm ? '✕ Bekor' : '+ Yangi reklama'}
        </button>
      </div>

      {/* Yangi reklama formasi */}
      {showForm && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5 mb-6">
          <h2 className="font-semibold text-white mb-4">Yangi reklama</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Sarlavha *</label>
              <input value={form.title} onChange={e => setForm(p => ({...p, title: e.target.value}))}
                placeholder="Reklama sarlavhasi"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Havola (URL) *</label>
              <input value={form.link_url} onChange={e => setForm(p => ({...p, link_url: e.target.value}))}
                placeholder="https://..."
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Tavsif</label>
              <input value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))}
                placeholder="Qisqa tavsif"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Rasm URL</label>
              <input value={form.image_url} onChange={e => setForm(p => ({...p, image_url: e.target.value}))}
                placeholder="https://...jpg"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Joylashuv</label>
              <select value={form.position} onChange={e => setForm(p => ({...p, position: e.target.value}))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none">
                {POSITIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Tugash sanasi</label>
              <input type="date" value={form.ends_at} onChange={e => setForm(p => ({...p, ends_at: e.target.value}))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
            </div>
          </div>
          <button onClick={createAd} disabled={saving || !form.title || !form.link_url}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl text-sm font-medium disabled:opacity-50 transition">
            {saving ? 'Saqlanmoqda...' : '✓ Saqlash'}
          </button>
        </div>
      )}

      {/* Reklamalar ro'yxati */}
      {loading ? <p className="text-gray-500">Yuklanmoqda...</p> : (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-800">
              <tr>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Reklama</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Joylashuv</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Kliklar</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Tugash</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Holat</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {ads.map(ad => (
                <tr key={ad.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                  <td className="px-4 py-3">
                    <p className="text-white font-medium">{ad.title}</p>
                    <a href={ad.link_url} target="_blank"
                      className="text-blue-400 text-xs hover:underline truncate block max-w-xs">
                      {ad.link_url}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-gray-400">
                    {POSITIONS.find(p => p.value === ad.position)?.label || ad.position}
                  </td>
                  <td className="px-4 py-3 text-gray-400">
                    👆 {ad.click_count || 0}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {ad.ends_at ? new Date(ad.ends_at).toLocaleDateString('uz-UZ') : 'Muddatsiz'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${ad.is_active ? 'bg-green-900 text-green-300' : 'bg-gray-800 text-gray-500'}`}>
                      {ad.is_active ? '🟢 Faol' : '⏸ To\'xtatilgan'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => toggleActive(ad.id, ad.is_active)}
                        className={`text-xs px-2 py-1 rounded-lg border transition ${ad.is_active ? 'border-yellow-700 text-yellow-400 hover:bg-yellow-900/30' : 'border-green-700 text-green-400 hover:bg-green-900/30'}`}>
                        {ad.is_active ? '⏸' : '▶'}
                      </button>
                      <button onClick={() => deleteAd(ad.id)}
                        className="text-xs px-2 py-1 rounded-lg border border-red-800 text-red-400 hover:bg-red-900/30">
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {ads.length === 0 && (
                <tr><td colSpan={6} className="text-center text-gray-500 py-8">Hali reklama yo'q</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
