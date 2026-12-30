'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const ROLE_PORTALS: Record<string, string> = {
  patient: '/patient',
  reception: '/reception',
  doctor: '/doctor',
  lab: '/lab',
  pharmacy: '/pharmacy',
  admin: '/admin',
}

const ROLE_LABELS: Record<string, string> = {
  patient: 'Patient',
  reception: 'Reception',
  doctor: 'Doctor',
  lab: 'Lab Technician',
  pharmacy: 'Pharmacist',
  admin: 'Admin',
}

export default function LoginPage() {
  const router = useRouter()
  const [role, setRole] = useState<string>('patient')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (!isSupabaseConfigured) {
      // Demo mode: go straight to the selected role's portal
      router.push(ROLE_PORTALS[role])
      return
    }

    try {
      const { createClient } = await import('@supabase/supabase-js')
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
      if (authError) throw authError
      if (!data.user) throw new Error('Login failed')
      router.push(ROLE_PORTALS[role])
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black text-2xl mx-auto mb-3">
            JH
          </div>
          <h1 className="text-xl font-bold text-slate-900">Jeevan Hospital</h1>
          <p className="text-sm text-slate-500">Sign in to your portal</p>
        </div>

        {/* Role selector */}
        <div className="grid grid-cols-3 gap-2 mb-5">
          {Object.entries(ROLE_LABELS).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setRole(key)
                if (!isSupabaseConfigured) {
                  router.push(ROLE_PORTALS[key])
                }
              }}
              className={`px-2 py-2 rounded-lg text-xs font-semibold border transition ${
                role === key
                  ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-300 hover:border-teal-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {isSupabaseConfigured ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-bold py-3 rounded-lg transition"
            >
              {loading ? 'Signing in…' : `Sign in as ${ROLE_LABELS[role]}`}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <button
              onClick={() => router.push(ROLE_PORTALS[role])}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-lg transition"
            >
              Open {ROLE_LABELS[role]} Portal
            </button>
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              Demo mode: Supabase environment variables are not set. The portals open with
              sample data — no credentials required.
            </p>
          </div>
        )}

        <div className="text-center mt-6">
          <Link href="/" className="text-sm text-slate-500 hover:text-teal-600 font-medium">
            ← Back to home
          </Link>
        </div>
      </div>
    </main>
  )
}
