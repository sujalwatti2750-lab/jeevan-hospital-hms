'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useTranslation } from '@/lib/i18n'
import SpecialtyBanner from '@/components/SpecialtyBanner'

export default function Header() {
  const { language, setLanguage, t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40">
      {/* Glass main bar */}
      <div className="backdrop-blur-xl bg-white/80 border-b border-white/60 shadow-[0_4px_24px_rgba(15,23,42,0.06)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 flex items-center justify-center shadow-lg shadow-teal-500/25">
              <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="currentColor">
                <path d="M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5V3z" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="font-black text-base sm:text-lg leading-none tracking-tight text-slate-900 truncate">{t('hospital.name')}</p>
              <p className="hidden sm:block text-[10px] text-slate-500 font-semibold uppercase tracking-widest mt-1">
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
            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="hidden sm:inline-flex px-2.5 py-1.5 text-[10px] font-bold bg-white/70 border border-slate-200 rounded-full text-slate-600 hover:border-teal-400 hover:text-teal-700 transition"
            >
              {language === 'en' ? 'हिंदी' : 'EN'}
            </button>
            <Link
              href="/patient"
              className="hidden sm:inline-flex text-xs font-bold px-3 py-2 text-slate-600 hover:text-teal-700 transition"
            >
              LOG IN
            </Link>
            <Link
              href="/login"
              className="hidden md:inline-flex text-xs font-bold px-3 py-2 border border-slate-200 rounded-full text-slate-600 hover:border-teal-500 hover:text-teal-700 transition"
            >
              Staff Portal
            </Link>
            <a
              href="#appointment-booking"
              className="btn-gradient text-white text-[11px] sm:text-xs font-black px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full shadow-lg shadow-teal-500/25 transition tracking-wide whitespace-nowrap shrink-0"
            >
              <span className="sm:hidden">BOOK OPD</span>
              <span className="hidden sm:inline">BOOK APPOINTMENT</span>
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
          <div className="lg:hidden bg-white/95 backdrop-blur-xl border-t border-slate-100 px-4 py-3 space-y-1 text-sm">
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

      <SpecialtyBanner />

      {/* Compact utility strip — emergency + phone, merged into the glass header */}
      <div className="backdrop-blur-xl bg-teal-900/95 text-teal-50 text-[11px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 bg-red-500/20 border border-red-400/40 text-red-200 font-bold px-2.5 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse"></span>
              24×7 EMERGENCY
            </span>
            <a href="tel:7974495288" className="hover:text-white flex items-center gap-1.5 transition font-semibold">
              📞 797449 5288
            </a>
            <a href="tel:9509643085" className="hover:text-white hidden sm:flex items-center gap-1.5 transition font-semibold">
              📞 950964 3085
            </a>
          </div>
          <span className="hidden md:block text-teal-200/80">
            Bazar Para, Kondagaon, Chhattisgarh 494226
          </span>
        </div>
      </div>
    </header>
  )
}
