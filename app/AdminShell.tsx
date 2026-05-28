'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/',              label: '📊 Dashboard'           },
  { href: '/users',         label: '👥 Foydalanuvchilar'    },
  { href: '/jobs',          label: '💼 Vakansiyalar'        },
  { href: '/applications',  label: '📨 Arizalar'            },
  { href: '/reports',       label: '📈 Hisobotlar'          },
  { href: '/ads', label: '📣 Reklamalar' },
]

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<any>(null)
  const [ready, setReady] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const saved = localStorage.getItem('ishbor_admin')
    if (saved) {
      setAdmin(JSON.parse(saved))
      setReady(true)
    } else {
      setReady(true)
    }
  }, [])

  if (!ready) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <p className="text-gray-500">Yuklanmoqda...</p>
    </div>
  )

  if (!admin) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <LoginForm onLogin={setAdmin} />
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-950 flex">
      {/* Sidebar */}
      <aside className="w-56 bg-gray-900 border-r border-gray-800 flex flex-col shrink-0">
        <div className="px-4 py-5 border-b border-gray-800">
          <p className="text-lg font-bold text-white">IshBor</p>
          <p className="text-xs text-red-400 mt-0.5">👑 Admin Panel</p>
        </div>
        <nav className="flex-1 px-2 py-4 flex flex-col gap-1">
          {NAV.map(item => (
            <Link key={item.href} href={item.href}
              className={`px-3 py-2 rounded-lg text-sm transition ${
                pathname === item.href
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-gray-800">
          <p className="text-xs text-gray-500 mb-1">{admin?.full_name || admin?.phone}</p>
          <button
            onClick={() => { localStorage.removeItem('ishbor_admin'); setAdmin(null) }}
            className="text-xs text-red-400 hover:text-red-300"
          >Chiqish</button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-auto bg-gray-950 text-white">
        {children}
      </main>
    </div>
  )
}

function LoginForm({ onLogin }: { onLogin: (u: any) => void }) {
  const [phone, setPhone] = useState('')
  const [otp, setOtp]     = useState('')
  const [devOtp, setDevOtp] = useState('')
  const [step, setStep]   = useState<'phone' | 'otp'>('phone')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  async function sendOTP() {
    setLoading(true); setError('')
    // OTP generatsiya (oddiy)
    const code = Math.floor(100000 + Math.random() * 900000).toString()
    sessionStorage.setItem('admin_otp', code)
    sessionStorage.setItem('admin_phone', phone)
    setDevOtp(code) // Development uchun
    setStep('otp')
    setLoading(false)
  }

  async function verifyOTP() {
    setLoading(true); setError('')
    const savedOtp = sessionStorage.getItem('admin_otp')
    const savedPhone = sessionStorage.getItem('admin_phone')

    if (otp !== savedOtp || phone !== savedPhone) {
      setError("Kod noto'g'ri")
      setLoading(false)
      return
    }

    // Foydalanuvchini tekshirish
    const res = await fetch(`${SUPABASE_URL}/rest/v1/users?phone=eq.${phone}&select=*`, {
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
      }
    })
    const users = await res.json()
    const user = users[0]

    if (!user || !user.is_admin) {
      setError("Sizda admin huquqi yo'q!")
      setLoading(false)
      return
    }

    localStorage.setItem('ishbor_admin', JSON.stringify(user))
    onLogin(user)
    setLoading(false)
  }

  return (
    <div className="w-full max-w-sm">
      <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
        <h1 className="text-xl font-bold text-white mb-1">IshBor Admin</h1>
        <p className="text-gray-500 text-sm mb-6">Faqat adminlar kira oladi</p>

        {step === 'phone' && (
          <div>
            <div className="flex gap-2 mb-3">
              <span className="bg-gray-800 px-3 py-2 rounded-lg text-gray-400 text-sm">+998</span>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="901234567"
                maxLength={9}
                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>
            {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
            <button onClick={sendOTP} disabled={phone.length < 9 || loading}
              className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-semibold text-sm disabled:opacity-50">
              {loading ? 'Yuborilmoqda...' : 'Kirish'}
            </button>
          </div>
        )}

        {step === 'otp' && (
          <div>
            <p className="text-gray-400 text-sm mb-2">+998{phone} ga yuborildi</p>
            {devOtp && (
              <div className="bg-yellow-900/30 border border-yellow-700 rounded-lg px-3 py-2 mb-3">
                <p className="text-xs text-yellow-500">🧪 Test kod:</p>
                <p className="text-yellow-300 font-bold text-2xl tracking-widest">{devOtp}</p>
              </div>
            )}
            <input
              type="text"
              value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="------"
              maxLength={6}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-3 text-center text-2xl tracking-widest font-mono mb-3 text-white outline-none focus:border-blue-500"
            />
            {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
            <button onClick={verifyOTP} disabled={otp.length < 6 || loading}
              className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-semibold text-sm disabled:opacity-50">
              {loading ? 'Tekshirilmoqda...' : 'Kirish'}
            </button>
            <button onClick={() => { setStep('phone'); setOtp(''); setError('') }}
              className="w-full text-gray-500 text-sm mt-2 py-1">← Orqaga</button>
          </div>
        )}
      </div>
    </div>
  )
}
