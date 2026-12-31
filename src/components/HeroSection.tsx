'use client'

import Image from 'next/image'
import { useTranslation } from '@/lib/i18n'

export default function HeroSection() {
  const { t } = useTranslation()

  return (
    <section className="relative bg-white pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-20 lg:pb-24">
      {/* Abstract gradient backdrop */}
      <div className="absolute inset-0 bg-gradient-to-tr from-teal-50 via-white to-sky-50 -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left: Content & Headline */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-100 text-teal-700 text-xs font-black uppercase tracking-widest rounded-full shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
                </span>
                Premium Healthcare 2026
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.1] tracking-tight">
                Your Trusted Partner in <br />
                <span className="text-teal-600 italic font-serif">Modern Healthcare</span>
              </h1>

              <p className="text-lg text-slate-600 max-w-2xl leading-relaxed font-medium">
                Jeevan Hospital brings world-class medical expertise to Kondagaon. Experience
                compassionate care with 24/7 emergency readiness and advanced diagnostic
                facilities.
              </p>
            </div>

            {/* Stat Badge */}
            <div className="flex items-center gap-4 sm:gap-6 p-4 sm:p-6 bg-white/60 backdrop-blur-sm rounded-3xl border border-white/50 shadow-sm">
                <div>
                    <p className="text-3xl font-black text-slate-900">96%</p>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Trusted Care Rate</p>
                </div>
                <div className="h-10 w-px bg-slate-200" />
                <div className="flex flex-col gap-2">
                    <p className="text-sm font-bold text-slate-900">Talk to 15+ Doctors</p>
                    <p className="text-xs text-teal-600 font-bold">Available online right now</p>
                </div>
            </div>

            {/* CTA */}
            <div className="flex flex-wrap gap-4">
              <a
                href="#appointment-booking"
                className="inline-flex items-center justify-center gap-3 bg-teal-600 hover:bg-teal-700 text-white px-8 py-4 rounded-full font-black text-sm transition-all shadow-xl shadow-teal-500/20 active:scale-95"
              >
                BOOK APPOINTMENT
              </a>
            </div>
          </div>

          {/* Right: Hero Image */}
          <div className="lg:col-span-5 relative min-h-[340px] sm:min-h-[420px] lg:min-h-[500px] rounded-[2.5rem] overflow-hidden shadow-2xl shadow-teal-500/20">
             <div className="absolute inset-0 bg-gradient-to-br from-teal-400 via-sky-500 to-indigo-600" />
             <div
                className="absolute inset-0 opacity-40"
                style={{ backgroundImage: 'radial-gradient(circle at 50% 25%, rgba(255,255,255,0.6) 0%, transparent 60%)' }}
             />
             <Image
                src="/doctors/doctor-b.png"
                alt="Dr. O.P. Nag"
                fill
                priority
                className="object-contain object-bottom drop-shadow-2xl"
             />
          </div>
        </div>
      </div>
    </section>
  )
}
