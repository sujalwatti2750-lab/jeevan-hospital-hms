'use client'

import Link from 'next/link'
import {
  SmartphoneIcon,
  DownloadIcon,
  StethoscopeIcon,
  CalendarIcon,
  TestTubeIcon,
  PillIcon,
} from '@/components/icons/MedicalIcons'
import { useHmsState } from '@/lib/hms-store'
import { useTranslation } from '@/lib/i18n'

export default function AppBand() {
  const hms = useHmsState()
  const { language } = useTranslation()
  const isHi = language === 'hi'
  const activeAppts = hms.appointments.filter(
    (a) => a.status === 'with_doctor' || a.status === 'checked_in' || a.status === 'waiting',
  )
  const currentToken = activeAppts.find((a) => a.status === 'with_doctor') ?? activeAppts[0]

  return (
    <section className="hero-mesh py-10 overflow-hidden relative">
      <div className="absolute inset-0 opacity-10 pointer-events-none" aria-hidden="true">
        <svg width="100%" height="100%">
          <pattern id="grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="text-white space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 backdrop-blur-md border border-white/25 rounded-full text-[10px] font-black uppercase tracking-widest">
              {isHi ? 'डिजिटल स्वास्थ्य सेवा' : 'Digital Healthcare'}
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight tracking-tight">
              {isHi ? (
                <>
                  जीवन हॉस्पिटल ऐप <br /> डाउनलोड करें
                </>
              ) : (
                <>
                  Download the Jeevan <br /> Hospital App
                </>
              )}
            </h2>
            <p className="text-blue-50 max-w-md text-base sm:text-lg font-medium leading-relaxed">
              {isHi
                ? 'ऑनलाइन अपॉइंटमेंट बुकिंग, जांच रिपोर्ट और लाइव ओपीडी टोकन ट्रैकिंग की सुविधा एक ही जगह पर।'
                : 'Access hospital services online including appointment booking, health report access, and OPD token tracking.'}
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/patient"
                className="bg-slate-950 hover:bg-slate-900 text-white px-7 py-3.5 rounded-2xl flex items-center gap-3.5 transition shadow-2xl active:scale-95 group"
              >
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-blue-500 transition-colors">
                  <SmartphoneIcon size={20} />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {isHi ? 'अभी उपलब्ध' : 'Available now'}
                  </p>
                  <p className="text-sm font-black uppercase tracking-wide">
                    {isHi ? 'मरीज़ पोर्टल खोलें' : 'Open Patient Portal'}
                  </p>
                </div>
              </Link>

              <button
                type="button"
                disabled
                className="bg-white/90 dark:bg-slate-900/80 text-blue-950 dark:text-white px-7 py-3.5 rounded-2xl flex items-center gap-3.5 shadow-xl opacity-85 cursor-not-allowed border border-white/30"
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center">
                  <DownloadIcon size={20} className="text-blue-600 dark:text-blue-400" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                    {isHi ? 'जल्द आ रहा है' : 'Coming Soon'}
                  </p>
                  <p className="text-sm font-black uppercase tracking-wide">
                    {isHi ? 'मोबाइल ऐप' : 'Mobile App'}
                  </p>
                </div>
              </button>
            </div>
          </div>

          <div className="relative flex justify-center lg:justify-end">
            <div className="relative w-64 h-[460px] bg-slate-900 rounded-[3rem] border-[8px] border-slate-800 shadow-2xl overflow-hidden transform lg:rotate-3 hover:rotate-0 transition-transform duration-500">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-2xl z-10" />
              <div className="absolute inset-0 bg-white dark:bg-[#0b132b]">
                <div className="p-5 pt-11 space-y-4 flex flex-col h-full">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs font-black">
                        +
                      </div>
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        {isHi ? 'जीवन एचएमएस' : 'Jeevan HMS'}
                      </span>
                    </div>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300">
                      {isHi ? 'लाइव' : 'Live'}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-slate-900 dark:bg-blue-950 text-white p-3.5">
                    <p className="text-[9px] uppercase tracking-widest text-blue-300 font-bold">
                      {isHi ? 'लाइव ओपीडी कतार' : 'Live OPD Queue'}
                    </p>
                    <p className="text-lg font-black mt-0.5">
                      {currentToken
                        ? isHi
                          ? `टोकन #${currentToken.token}`
                          : `Token #${currentToken.token}`
                        : isHi
                        ? 'कतार चालू है'
                        : 'Queue Open'}
                    </p>
                    <p className="text-[10px] text-slate-300 mt-0.5">
                      {isHi
                        ? `कतार में ${activeAppts.length} मरीज़ सक्रिय`
                        : `${activeAppts.length} active in queue`}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-3 bg-blue-50 dark:bg-slate-800/80 rounded-2xl border border-blue-100 dark:border-slate-700 flex flex-col items-center justify-center gap-1.5 text-blue-600 dark:text-blue-400">
                      <StethoscopeIcon size={20} />
                      <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200">
                        {isHi ? 'डॉक्टर' : 'Doctors'}
                      </span>
                    </div>
                    <div className="p-3 bg-blue-50 dark:bg-slate-800/80 rounded-2xl border border-blue-100 dark:border-slate-700 flex flex-col items-center justify-center gap-1.5 text-blue-600 dark:text-blue-400">
                      <CalendarIcon size={20} />
                      <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200">
                        {isHi ? 'ओपीडी बुक' : 'Book OPD'}
                      </span>
                    </div>
                    <div className="p-3 bg-blue-50 dark:bg-slate-800/80 rounded-2xl border border-blue-100 dark:border-slate-700 flex flex-col items-center justify-center gap-1.5 text-blue-600 dark:text-blue-400">
                      <TestTubeIcon size={20} />
                      <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200">
                        {isHi ? 'लैब रिपोर्ट' : 'Lab Reports'}
                      </span>
                    </div>
                    <div className="p-3 bg-blue-50 dark:bg-slate-800/80 rounded-2xl border border-blue-100 dark:border-slate-700 flex flex-col items-center justify-center gap-1.5 text-blue-600 dark:text-blue-400">
                      <PillIcon size={20} />
                      <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200">
                        {isHi ? 'फार्मेसी' : 'Pharmacy'}
                      </span>
                    </div>
                  </div>
                  <div className="mt-auto">
                    <div className="w-full py-2.5 btn-gradient text-white text-[11px] font-black text-center rounded-xl">
                      {isHi ? 'अपॉइंटमेंट बुक करें' : 'Book Appointment'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -inset-20 bg-white/20 blur-[100px] -z-10 rounded-full" />
          </div>
        </div>
      </div>
    </section>
  )
}
