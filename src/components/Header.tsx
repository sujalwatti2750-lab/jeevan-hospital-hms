'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useTranslation } from '@/lib/i18n'
import { useTheme } from '@/components/ThemeProvider'
import { SunIcon, MoonIcon } from '@/components/icons/MedicalIcons'

export default function Header() {
  const { language, setLanguage } = useTranslation()
  const { theme, toggleTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const isHi = language === 'hi'

  return (
    <header className="sticky top-0 z-40">
      {/* Main airy navigation bar */}
      <div className="backdrop-blur-xl bg-white/90 dark:bg-[#080f23]/88 border-b border-slate-200/70 dark:border-slate-800/80 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-slate-900 dark:bg-blue-600 flex items-center justify-center shadow-md shadow-blue-900/15">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor">
                <path d="M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5V3z" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="font-black text-base sm:text-lg leading-none tracking-tight text-slate-900 dark:text-white truncate">
                {isHi ? 'जीवन हॉस्पिटल' : 'Jeevan Hospital'}
                <span className="text-blue-600 dark:text-blue-400">+</span>
              </p>
              <p className="hidden sm:block text-[10px] text-slate-500 dark:text-slate-400 font-semibold tracking-wider mt-0.5">
                {isHi ? 'कोण्डागांव · छत्तीसगढ़' : 'Kondagaon · Chhattisgarh'}
              </p>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-[13px] font-semibold text-slate-600 dark:text-slate-300">
            <Link href="/" className="text-slate-900 dark:text-white font-bold">
              {isHi ? 'होम' : 'Home'}
            </Link>
            <Link href="/#departments" className="hover:text-blue-600 dark:hover:text-blue-400 transition">
              {isHi ? 'ईलाज' : 'Treatments'}
            </Link>
            <Link href="/#doctors" className="hover:text-blue-600 dark:hover:text-blue-400 transition">
              {isHi ? 'डॉक्टर' : 'Doctors'}
            </Link>
            <Link href="/#services" className="hover:text-blue-600 dark:hover:text-blue-400 transition">
              {isHi ? 'जांच' : 'Diagnostics'}
            </Link>
            <Link href="/queue" className="hover:text-blue-600 dark:hover:text-blue-400 transition">
              {isHi ? 'लाइव कतार' : 'Live Queue'}
            </Link>
            <Link href="/#address" className="hover:text-blue-600 dark:hover:text-blue-400 transition">
              {isHi ? 'संपर्क' : 'Contact'}
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Dark / Light Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 inline-flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300 border border-slate-200/80 dark:border-slate-700 transition cursor-pointer"
              aria-label={isHi ? 'थीम बदलें' : 'Toggle theme'}
              title={theme === 'dark' ? (isHi ? 'लाइट मोड' : 'Light Mode') : (isHi ? 'डार्क मोड' : 'Dark Mode')}
            >
              {theme === 'dark' ? <SunIcon size={15} /> : <MoonIcon size={15} />}
            </button>

            {/* Language Toggle */}
            <button
              onClick={() => setLanguage(isHi ? 'en' : 'hi')}
              className="px-2.5 sm:px-3 py-1.5 shrink-0 text-[11px] font-bold bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 transition cursor-pointer whitespace-nowrap"
            >
              {isHi ? 'EN' : 'हिंदी'}
            </button>

            <Link
              href="/patient"
              className="hidden sm:inline-flex text-xs font-bold px-3 py-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
            >
              {isHi ? 'मरीज़ पोर्टल' : 'Patient Portal'}
            </Link>
            <Link
              href="/login"
              className="hidden md:inline-flex text-xs font-bold px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-full text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:border-blue-400 dark:hover:text-blue-400 transition"
            >
              {isHi ? 'स्टाफ लॉगिन' : 'Staff Login'}
            </Link>
            <a
              href="#appointment-booking"
              className="hidden sm:inline-flex btn-gradient text-white text-xs font-bold px-4 sm:px-5 py-2.5 rounded-full shadow-lg shadow-blue-500/25 transition whitespace-nowrap shrink-0"
            >
              {isHi ? 'अपॉइंटमेंट' : 'Appointment'}
            </a>
            <button
              className="lg:hidden p-1.5 sm:p-2 shrink-0 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => setOpen(!open)}
              aria-label={isHi ? 'मेनू' : 'Menu'}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {open && (
          <div className="lg:hidden bg-white dark:bg-[#0b132b] border-t border-slate-100 dark:border-slate-800 px-5 py-4 space-y-2 text-sm font-medium">
            <Link href="/#departments" onClick={() => setOpen(false)} className="block py-1.5 text-slate-700 dark:text-slate-200">
              {isHi ? 'ईलाज' : 'Treatments'}
            </Link>
            <Link href="/#doctors" onClick={() => setOpen(false)} className="block py-1.5 text-slate-700 dark:text-slate-200">
              {isHi ? 'डॉक्टर' : 'Doctors'}
            </Link>
            <Link href="/#services" onClick={() => setOpen(false)} className="block py-1.5 text-slate-700 dark:text-slate-200">
              {isHi ? 'जांच' : 'Diagnostics'}
            </Link>
            <Link href="/queue" onClick={() => setOpen(false)} className="block py-1.5 text-blue-600 dark:text-blue-400 font-bold">
              {isHi ? 'लाइव टीवी कतार' : 'Live TV Queue'}
            </Link>
            <Link href="/#address" onClick={() => setOpen(false)} className="block py-1.5 text-slate-700 dark:text-slate-200">
              {isHi ? 'संपर्क करें' : 'Contact Us'}
            </Link>
            <Link href="/patient" onClick={() => setOpen(false)} className="block py-1.5 text-slate-700 dark:text-slate-200">
              {isHi ? 'मरीज़ पोर्टल' : 'Patient Portal'}
            </Link>
            <Link href="/login" onClick={() => setOpen(false)} className="block py-1.5 text-blue-600 dark:text-blue-400 font-bold">
              {isHi ? 'स्टाफ लॉगिन' : 'Staff Login'}
            </Link>
          </div>
        )}
      </div>

      {/* Slim emergency utility bar */}
      <div className="bg-slate-900 dark:bg-[#040814] text-slate-200 text-[11px] border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 bg-red-500/20 border border-red-400/40 text-red-200 font-bold px-2.5 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              {isHi ? '24×7 आपातकालीन सेवा' : '24×7 EMERGENCY'}
            </span>
            <a href="tel:7974503182" className="hover:text-white transition font-semibold">
              797450 3182
            </a>
            <a href="tel:9509643085" className="hover:text-white hidden sm:inline transition font-semibold">
              · 950964 3085
            </a>
          </div>
          <span className="hidden md:block text-slate-400">
            {isHi ? 'कोण्डागांव, छत्तीसगढ़ 494226' : 'Kondagaon, Chhattisgarh 494226'}
          </span>
        </div>
      </div>
    </header>
  )
}
