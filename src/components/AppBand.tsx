'use client'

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
              <button className="bg-slate-950 hover:bg-slate-900 text-white px-8 py-4 rounded-2xl flex items-center gap-4 transition shadow-2xl active:scale-95 group">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-teal-500 transition-colors">
                  <SmartphoneIcon size={20} />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Available on</p>
                  <p className="text-sm font-black uppercase tracking-wide">Install Web App</p>
                </div>
              </button>

              <button className="bg-white hover:bg-teal-50 text-teal-900 px-8 py-4 rounded-2xl flex items-center gap-4 transition shadow-2xl active:scale-95 group">
                <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center">
                  <DownloadIcon size={20} className="text-teal-600" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-bold text-teal-600 uppercase tracking-widest">Coming Soon</p>
                  <p className="text-sm font-black uppercase tracking-wide italic opacity-60">Mobile Version</p>
                </div>
              </button>
            </div>
          </div>

          <div className="relative flex justify-center lg:justify-end">
            {/* Phone Mockup Representation */}
            <div className="relative w-64 h-[520px] bg-slate-900 rounded-[3rem] border-[8px] border-slate-800 shadow-2xl overflow-hidden transform lg:rotate-3 hover:rotate-0 transition-transform duration-500">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-2xl z-10" />
              <div className="absolute inset-0 bg-white">
                {/* Mock UI */}
                <div className="p-6 pt-12 space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 rounded-lg bg-teal-600" />
                    <div className="w-8 h-2 bg-slate-100 rounded-full" />
                  </div>
                  <div className="space-y-2">
                    <div className="w-3/4 h-3 bg-slate-900 rounded-full" />
                    <div className="w-1/2 h-2 bg-slate-200 rounded-full" />
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-4">
                    <div className="aspect-square bg-teal-50 rounded-2xl border border-teal-100 flex items-center justify-center text-teal-700">
                      <StethoscopeIcon size={24} />
                    </div>
                    <div className="aspect-square bg-teal-50 rounded-2xl border border-teal-100 flex items-center justify-center text-teal-700">
                      <CalendarIcon size={24} />
                    </div>
                    <div className="aspect-square bg-teal-50 rounded-2xl border border-teal-100 flex items-center justify-center text-teal-700">
                      <TestTubeIcon size={24} />
                    </div>
                    <div className="aspect-square bg-teal-50 rounded-2xl border border-teal-100 flex items-center justify-center text-teal-700">
                      <PillIcon size={24} />
                    </div>
                  </div>
                  <div className="pt-8">
                    <div className="w-full h-10 bg-slate-900 rounded-xl" />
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
