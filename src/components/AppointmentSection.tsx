'use client'

import { Suspense } from 'react'
import ConsultationForm from '@/components/ConsultationForm'
import { PhoneCallIcon } from '@/components/icons/MedicalIcons'

export default function AppointmentSection() {
  const benefits = [
    'Pick a doctor and a time that suits you',
    'Get a confirmed OPD token the moment you book',
    'See your name on the live queue — no re-registration',
    'Consultation, diagnostics and reports in one visit',
  ]

  return (
    <section id="appointment-booking" className="relative py-20 overflow-hidden">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute top-10 right-0 w-80 h-80 rounded-full bg-teal-300/20 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-sky-300/20 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-teal-600 font-black text-xs uppercase tracking-widest">Book Online</span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
              Schedule Your Visit in Minutes
            </h2>
            <p className="text-slate-500 text-sm mt-3 max-w-md">
              Choose your department and a convenient time, and we will confirm your OPD
              appointment on the spot.
            </p>

            <ul className="mt-8 space-y-4">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <span className="mt-0.5 w-6 h-6 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-xs font-black shrink-0">
                    ✓
                  </span>
                  <span className="text-slate-700 text-sm font-medium">{b}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 p-5 rounded-3xl bg-gradient-to-br from-teal-600 to-sky-700 text-white shadow-xl shadow-teal-500/20 max-w-md">
              <p className="text-[10px] font-black uppercase tracking-widest text-teal-100">Prefer to call?</p>
              <div className="flex items-center gap-3 mt-2">
                <span className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
                  <PhoneCallIcon size={20} className="text-white" />
                </span>
                <div>
                  <a href="tel:7974495288" className="text-2xl font-black hover:underline">797449 5288</a>
                  <p className="text-teal-100 text-xs font-semibold">24×7 Emergency & OPD</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-3xl overflow-hidden">
            <div className="bg-gradient-to-r from-slate-900 to-teal-900 p-6 text-center">
              <h3 className="text-white text-xl font-black">Schedule Your <span className="text-teal-300">Visit</span></h3>
              <p className="text-slate-300 text-[10px] font-bold uppercase tracking-[0.2em] mt-1">Confirmed OPD Token Instantly</p>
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
    </section>
  )
}
