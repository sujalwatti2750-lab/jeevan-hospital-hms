'use client'

import { Suspense } from 'react'
import { useTranslation } from '@/lib/i18n'
import ConsultationForm from '@/components/ConsultationForm'
import { PhoneCallIcon, StethoscopeIcon, UserCheckIcon, FlaskConicalIcon, HospitalBuildingIcon } from '@/components/icons/MedicalIcons'

export default function HeroSection() {
  const { t } = useTranslation()

  return (
    <section className="relative bg-white overflow-hidden border-b border-slate-100">
      {/* Background patterns similar to enterprise hospital sites */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" aria-hidden="true">
        <svg width="100%" height="100%">
          <pattern id="dots" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="currentColor" className="text-slate-900" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#dots)" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left: Content & Headline */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-50 border border-teal-100 text-teal-700 text-xs font-black uppercase tracking-widest rounded-full">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
                </span>
                Leading Multi-Specialty Care
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.1] tracking-tight">
                New Benchmark in <br />
                <span className="text-teal-600 italic font-serif">Healthcare.</span>
              </h1>

              <p className="text-lg text-slate-600 max-w-2xl leading-relaxed font-medium">
                Jeevan Hospital brings world-class medical expertise to Kondagaon.
                Experience compassionate care with 24/7 emergency readiness and
                advanced diagnostic facilities.
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <a
                href="tel:7974495288"
                className="inline-flex items-center justify-center gap-3 bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-full font-black text-sm transition-all shadow-xl shadow-slate-900/20 active:scale-95"
              >
                <PhoneCallIcon className="w-5 h-5 text-white" />
                EMERGENCY: 797449 5288
              </a>
              <a
                href="#departments"
                className="inline-flex items-center justify-center gap-3 bg-white border-2 border-slate-200 hover:border-teal-600 hover:text-teal-600 text-slate-700 px-8 py-4 rounded-full font-black text-sm transition-all active:scale-95"
              >
                EXPLORE SERVICES
              </a>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-4">
              {[
                { label: '24/7 Care', icon: <StethoscopeIcon className="text-teal-400" /> },
                { label: 'Expert Doctors', icon: <UserCheckIcon className="text-teal-400" /> },
                { label: 'Advanced Lab', icon: <FlaskConicalIcon className="text-teal-400" /> },
                { label: 'Modern Ward', icon: <HospitalBuildingIcon className="text-teal-400" /> },
              ].map((badge) => (
                <div key={badge.label} className="flex flex-col items-center sm:items-start gap-2">
                  <span className="text-2xl grayscale group-hover:grayscale-0 transition-all">{badge.icon}</span>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{badge.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Modern Form Card */}
          <div className="lg:col-span-5 relative" id="appointment-booking">
            <div className="absolute -inset-4 bg-teal-500/5 rounded-[2rem] blur-3xl -z-10" aria-hidden="true" />
            <div className="bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-100 overflow-hidden relative">
              <div className="bg-slate-900 p-6 text-center border-b border-slate-800">
                <h2 className="text-white text-xl font-black">Schedule Your <span className="text-teal-400">Visit</span></h2>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-1">Confirmed OPD Token Instantly</p>
              </div>
              <div className="p-6">
                <Suspense
                  fallback={
                    <div className="space-y-4 animate-pulse">
                      <div className="h-10 bg-slate-100 rounded-lg w-full" />
                      <div className="grid grid-cols-2 gap-4">
                        <div className="h-10 bg-slate-100 rounded-lg" />
                        <div className="h-10 bg-slate-100 rounded-lg" />
                      </div>
                      <div className="h-24 bg-slate-100 rounded-lg w-full" />
                    </div>
                  }
                >
                  <ConsultationForm />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
