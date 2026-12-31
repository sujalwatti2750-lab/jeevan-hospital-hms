'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ReactNode, useState } from 'react'
import { useTranslation } from '@/lib/i18n'
import { clearActiveSession, loadActiveSession } from '@/lib/hms-store'
import { getOrCreateDeviceId } from '@/lib/device-id'

interface StaffShellProps {
  role: string
  roleLabel: string
  title: string
  subtitle?: string
  tabs?: { id: string; label: string }[]
  activeTab?: string
  onTabChange?: (id: string) => void
  children: ReactNode
  headerAction?: ReactNode
}

export default function StaffShell({
  role,
  roleLabel,
  title,
  subtitle,
  tabs,
  activeTab,
  onTabChange,
  children,
  headerAction,
}: StaffShellProps) {
  const router = useRouter()
  const { language, setLanguage } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    const session = loadActiveSession()
    if (session?.id && session.role !== 'admin' && session.role !== 'doctor') {
      void fetch('/api/auth/device-session', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          staffId: session.id,
          deviceId: getOrCreateDeviceId(),
        }),
      }).catch(() => undefined)
    }
    clearActiveSession()
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top bar */}
      <header className="bg-slate-900 text-white sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-teal-600 rounded-lg flex items-center justify-center font-black">
              JH
            </div>
            <div>
              <p className="font-bold text-sm leading-tight">Jeevan Hospital</p>
              <p className="text-[11px] text-slate-400">{title}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              key={role}
              data-role={role}
              className="hidden sm:inline-block bg-teal-600/20 text-teal-300 border border-teal-500/30 text-xs font-bold px-2.5 py-1 rounded-full"
            >
              {roleLabel}
            </span>

            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="px-2 py-1 text-xs bg-slate-800 rounded border border-slate-700 hover:text-teal-400"
            >
              {language === 'en' ? 'हिंदी' : 'EN'}
            </button>

            <Link
              href="/attendance"
              className="text-xs bg-teal-600/20 hover:bg-teal-600/30 text-teal-200 border border-teal-500/30 px-2.5 py-1.5 rounded font-semibold transition"
            >
              Attendance
            </Link>

            <Link
              href="/"
              className="hidden sm:block text-xs text-slate-400 hover:text-white"
            >
              ← Public site
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded font-medium"
            >
              Logout
            </button>

            {tabs && (
              <button
                className="sm:hidden p-2"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Menu"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Tab bar (mobile) */}
        {tabs && menuOpen && (
          <div className="sm:hidden bg-slate-950 border-t border-slate-800 px-4 py-3">
            <div className="flex flex-col gap-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    onTabChange?.(t.id)
                    setMenuOpen(false)
                  }}
                  className={`text-left px-3 py-2 rounded text-sm ${
                    activeTab === t.id
                      ? 'bg-teal-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Tabs (desktop) */}
      {tabs && tabs.length > 0 && (
        <nav className="bg-white border-b border-slate-200 hidden sm:block sticky top-[60px] z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => onTabChange?.(t.id)}
                className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition ${
                  activeTab === t.id
                    ? 'border-teal-600 text-teal-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* Subtitle + actions row */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {headerAction}
      </div>

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 pb-12 flex-1">{children}</main>
    </div>
  )
}

export function EmptyState({ icon, title, hint }: { icon: ReactNode; title: string; hint?: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
      <div className="flex justify-center mb-3">{icon}</div>
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      {hint && <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">{hint}</p>}
    </div>
  )
}

export function StatCard({
  label,
  value,
  accent = 'slate',
}: {
  label: string
  value: string | number
  accent?: 'slate' | 'teal' | 'red' | 'blue'
}) {
  const accentClasses: Record<string, string> = {
    slate: 'bg-white border-slate-200',
    teal: 'bg-teal-50 border-teal-200',
    red: 'bg-red-50 border-red-200',
    blue: 'bg-blue-50 border-blue-200',
  }
  return (
    <div className={`rounded-xl border p-5 ${accentClasses[accent]}`}>
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="text-3xl font-black text-slate-900 mt-1">{value}</p>
    </div>
  )
}
