'use client'
import { useEffect, useState } from 'react'

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  useEffect(() => {
    fetch(`${SUPABASE_URL}/rest/v1/users?select=*&order=created_at.desc`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    })
      .then(r => r.json())
      .then(d => { setUsers(d); setLoading(false) })
  }, [])

  async function toggleAdmin(userId: string, isAdmin: boolean) {
    await fetch(`${SUPABASE_URL}/rest/v1/users?id=eq.${userId}`, {
      method: 'PATCH',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ is_admin: !isAdmin })
    })
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_admin: !isAdmin } : u))
  }

  async function deleteUser(userId: string) {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return
    await fetch(`${SUPABASE_URL}/rest/v1/users?id=eq.${userId}`, {
      method: 'DELETE',
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    })
    setUsers(prev => prev.filter(u => u.id !== userId))
  }

  const filtered = users.filter(u => {
    const matchSearch = u.phone?.includes(search) || u.full_name?.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || u.role === filter || (filter === 'admin' && u.is_admin)
    return matchSearch && matchFilter
  })

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white mb-1">Foydalanuvchilar</h1>
      <p className="text-gray-500 text-sm mb-6">Jami: {users.length} ta</p>

      <div className="flex gap-3 mb-4">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Telefon yoki ism..."
          className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
        <select value={filter} onChange={e => setFilter(e.target.value)}
          className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none">
          <option value="all">Hammasi</option>
          <option value="seeker">Ish izlovchilar</option>
          <option value="employer">Ish beruvchilar</option>
          <option value="admin">Adminlar</option>
        </select>
      </div>

      {loading ? <p className="text-gray-500">Yuklanmoqda...</p> : (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-800">
              <tr>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Foydalanuvchi</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Rol</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Shahar</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Sana</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => (
                <tr key={user.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{user.full_name || '—'}</p>
                    <p className="text-gray-500 text-xs">{user.phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 flex-wrap">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${user.role === 'employer' ? 'bg-purple-900 text-purple-300' : 'bg-blue-900 text-blue-300'}`}>
                        {user.role === 'employer' ? '🏢 Ish beruvchi' : '💼 Ish izlovchi'}
                      </span>
                      {user.is_admin && <span className="text-xs px-2 py-0.5 rounded-full bg-red-900 text-red-300">👑 Admin</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{user.city || '—'}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {new Date(user.created_at).toLocaleDateString('uz-UZ')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => toggleAdmin(user.id, user.is_admin)}
                        className={`text-xs px-2 py-1 rounded-lg border transition ${user.is_admin ? 'border-red-700 text-red-400 hover:bg-red-900/30' : 'border-blue-700 text-blue-400 hover:bg-blue-900/30'}`}>
                        {user.is_admin ? 'Admin olish' : 'Admin qilish'}
                      </button>
                      <button onClick={() => deleteUser(user.id)}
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
