'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useTranslation } from '@/lib/i18n'

const chips = ['Multi-Specialty', 'Cardiology', 'Diabetes Care', '24×7 Emergency', 'In-House Diagnostics', 'Sonography', 'Pathology']

export default function Header() {
  const { language, setLanguage, t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Row 1 — utility bar */}
      <div className="bg-[#0b1f3a] text-slate-300 text-[11px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <a href="tel:7974495288" className="hover:text-white flex items-center gap-1.5 transition">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-3.5 h-3.5 text-teal-400">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              797449 5288
            </a>
            <a href="tel:9509643085" className="hover:text-white hidden sm:flex items-center gap-1.5 transition">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-3.5 h-3.5 text-teal-400">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              950964 3085
            </a>
            <span className="hidden md:inline text-slate-400 border-l border-slate-700 pl-5">
              Bazar Para, Kondagaon, Chhattisgarh 494226
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 bg-red-500/15 border border-red-500/30 text-red-300 font-bold px-2 py-0.5 rounded">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse"></span>
              24×7 EMERGENCY
            </span>
            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="px-2 py-0.5 text-[10px] font-bold bg-white/5 border border-white/10 rounded hover:bg-white/10 hover:text-white transition"
            >
              {language === 'en' ? 'हिंदी' : 'EN'}
            </button>
          </div>
        </div>
      </div>

      {/* Row 2 — main nav */}
      <div className="bg-white text-slate-800 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center shadow-sm">
              <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="currentColor">
                <path d="M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5V3z" />
              </svg>
            </div>
            <div>
              <p className="font-black text-lg leading-none tracking-tight text-slate-900">{t('hospital.name')}</p>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-widest mt-1">
                A Multi-Specialty Hospital
              </p>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-[13px] font-semibold text-slate-600">
            <Link href="/" className="text-teal-700">Home</Link>
            <Link href="/#departments" className="hover:text-teal-700 transition">Departments</Link>
            <Link href="/#doctors" className="hover:text-teal-700 transition">Doctors</Link>
            <Link href="/#services" className="hover:text-teal-700 transition">Diagnostics</Link>
            <Link href="/queue" className="hover:text-teal-700 transition">TV Queue</Link>
            <Link href="/#address" className="hover:text-teal-700 transition">Contact Us</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/patient"
              className="hidden sm:inline-flex text-xs font-bold px-3 py-2 text-slate-600 hover:text-teal-700 transition"
            >
              LOG IN
            </Link>
            <Link
              href="/login"
              className="hidden sm:inline-flex text-xs font-bold px-3 py-2 border border-slate-200 rounded-lg text-slate-600 hover:border-teal-500 hover:text-teal-700 transition"
            >
              Staff Portal
            </Link>
            <a
              href="#appointment-booking"
              className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-black px-4 py-2.5 rounded-lg shadow-sm transition tracking-wide"
            >
              BOOK APPOINTMENT
            </a>
            <button
              className="lg:hidden p-2 text-slate-600"
              onClick={() => setOpen(!open)}
              aria-label="Menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {open && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1 text-sm">
            <Link href="/#departments" onClick={() => setOpen(false)} className="block py-2 text-slate-600">Departments</Link>
            <Link href="/#doctors" onClick={() => setOpen(false)} className="block py-2 text-slate-600">Doctors</Link>
            <Link href="/#services" onClick={() => setOpen(false)} className="block py-2 text-slate-600">Diagnostics</Link>
            <Link href="/queue" onClick={() => setOpen(false)} className="block py-2 text-teal-700 font-semibold">Live TV Queue</Link>
            <Link href="/#address" onClick={() => setOpen(false)} className="block py-2 text-slate-600">Contact Us</Link>
            <Link href="/patient" onClick={() => setOpen(false)} className="block py-2 text-slate-600">Patient Portal</Link>
            <Link href="/login" onClick={() => setOpen(false)} className="block py-2 text-teal-700 font-semibold">Staff Login</Link>
          </div>
        )}
      </div>

      {/* Row 3 — specialty chips */}
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto">
          {chips.map((c) => (
            <a
              key={c}
              href="#departments"
              className="whitespace-nowrap text-[11px] font-semibold text-slate-500 hover:text-teal-700 px-2.5 py-1 rounded-full hover:bg-teal-50 transition"
            >
              {c}
            </a>
          ))}
        </div>
      </div>
    </header>
  )
}
