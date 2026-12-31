'use client'

import Link from 'next/link'
import { SmartphoneIcon, DownloadIcon, StethoscopeIcon, CalendarIcon, TestTubeIcon, PillIcon } from '@/components/icons/MedicalIcons'

export default function AppBand() {
  return (
    <section className="bg-gradient-to-br from-teal-600 to-teal-800 py-16 overflow-hidden relative">
      <div className="absolute inset-0 opacity-10 pointer-events-none" aria-hidden="true">
        <svg width="100%" height="100%">
          <pattern id="grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="text-white space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-[10px] font-black uppercase tracking-widest">
              Digital Healthcare
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight tracking-tight">
              Download the Jeevan <br /> Hospital App
            </h2>
            <p className="text-teal-50 max-w-md text-lg font-medium leading-relaxed">
              Access hospital services online including appointment booking, health report access, and OPD token tracking.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <Link
                href="/patient"
                className="bg-slate-950 hover:bg-slate-900 text-white px-8 py-4 rounded-2xl flex items-center gap-4 transition shadow-2xl active:scale-95 group"
              >
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-teal-500 transition-colors">
                  <SmartphoneIcon size={20} />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Available now</p>
                  <p className="text-sm font-black uppercase tracking-wide">Open Patient Portal</p>
                </div>
              </Link>

              <button
                type="button"
                disabled
                className="bg-white/90 text-teal-900 px-8 py-4 rounded-2xl flex items-center gap-4 shadow-xl opacity-80 cursor-not-allowed"
              >
                <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center">
                  <DownloadIcon size={20} className="text-teal-600" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-bold text-teal-600 uppercase tracking-widest">Coming Soon</p>
                  <p className="text-sm font-black uppercase tracking-wide">Mobile App</p>
                </div>
              </button>
            </div>
          </div>

          <div className="relative flex justify-center lg:justify-end">
            {/* Phone Mockup Representation */}
            <div className="relative w-64 h-[500px] bg-slate-900 rounded-[3rem] border-[8px] border-slate-800 shadow-2xl overflow-hidden transform lg:rotate-3 hover:rotate-0 transition-transform duration-500">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-2xl z-10" />
              <div className="absolute inset-0 bg-white">
                {/* App Preview UI */}
                <div className="p-5 pt-11 space-y-5 flex flex-col h-full">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-teal-600 text-white flex items-center justify-center text-xs font-black">+</div>
                      <span className="text-xs font-black text-slate-900">Jeevan HMS</span>
                    </div>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700">Live</span>
                  </div>
                  <div className="rounded-2xl bg-slate-900 text-white p-3.5">
                    <p className="text-[9px] uppercase tracking-widest text-teal-300 font-bold">Live OPD Queue</p>
                    <p className="text-lg font-black mt-0.5">Token #12</p>
                    <p className="text-[10px] text-slate-300 mt-0.5">Est. wait: ~10 mins</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-3 bg-teal-50 rounded-2xl border border-teal-100 flex flex-col items-center justify-center gap-1.5 text-teal-700">
                      <StethoscopeIcon size={20} />
                      <span className="text-[10px] font-bold text-slate-700">Doctors</span>
                    </div>
                    <div className="p-3 bg-teal-50 rounded-2xl border border-teal-100 flex flex-col items-center justify-center gap-1.5 text-teal-700">
                      <CalendarIcon size={20} />
                      <span className="text-[10px] font-bold text-slate-700">Book OPD</span>
                    </div>
                    <div className="p-3 bg-teal-50 rounded-2xl border border-teal-100 flex flex-col items-center justify-center gap-1.5 text-teal-700">
                      <TestTubeIcon size={20} />
                      <span className="text-[10px] font-bold text-slate-700">Lab Reports</span>
                    </div>
                    <div className="p-3 bg-teal-50 rounded-2xl border border-teal-100 flex flex-col items-center justify-center gap-1.5 text-teal-700">
                      <PillIcon size={20} />
                      <span className="text-[10px] font-bold text-slate-700">Pharmacy</span>
                    </div>
                  </div>
                  <div className="mt-auto">
                    <div className="w-full py-2.5 btn-gradient text-white text-[11px] font-black text-center rounded-xl">
                      Book Appointment
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Ambient Background Glow */}
            <div className="absolute -inset-20 bg-white/20 blur-[100px] -z-10 rounded-full" />
          </div>
        </div>
      </div>
    </section>
  )
}
