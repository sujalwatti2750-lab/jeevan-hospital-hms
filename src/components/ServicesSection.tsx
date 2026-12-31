'use client'

import { TestTubeIcon, ActivityIcon, SyringeIcon } from '@/components/icons/MedicalIcons'
import { useTranslation } from '@/lib/i18n'

export default function ServicesSection() {
  const { language } = useTranslation()
  const isHi = language === 'hi'

  const services = [
    {
      icon: <SyringeIcon size={22} />,
      name: isHi ? 'सोनोग्राफी (अल्ट्रासाउंड)' : 'Sonography',
      code: isHi ? 'सोनोग्राफी' : 'SONOGRAPHY',
      detail: isHi
        ? 'पीसी-पीएनडीटी फॉर्म-एफ अनुरूप अल्ट्रासाउंड जांच'
        : 'PC-PNDT Form F compliant ultrasound scans',
      featured: true,
    },
    {
      icon: <ActivityIcon size={22} />,
      name: isHi ? 'एक्स-रे इमेजिंग' : 'X-Ray Imaging',
      code: isHi ? 'एक्स-रे' : 'X_RAY',
      detail: isHi ? 'इन-हाउस डिजिटल एक्स-रे जांच सुविधा' : 'In-house diagnostic X-ray imaging',
    },
    {
      icon: <ActivityIcon size={22} />,
      name: isHi ? 'ईसीजी (12-लीड)' : 'ECG (12-Lead)',
      code: isHi ? 'ईसीजी' : 'ECG',
      detail: isHi ? 'त्वरित 12-लीड हृदय परीक्षण सुविधा' : 'Rapid 12-lead cardiac evaluation',
    },
    {
      icon: <TestTubeIcon size={22} />,
      name: isHi ? 'पैथोलॉजी लैब' : 'Pathology Lab',
      code: isHi ? 'पैथोलॉजी' : 'PATHOLOGY',
      detail: isHi ? 'इन-हाउस रक्त एवं सभी जांच परीक्षण' : 'In-house blood & diagnostic tests',
    },
  ]

  return (
    <section id="services" className="py-6 sm:py-8 bg-white dark:bg-[#060b18] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-[11px] font-bold uppercase tracking-[0.2em]">
              <span className="w-5 h-px bg-blue-600 dark:bg-blue-400" />
              <span>{isHi ? 'जांच सुविधाएं' : 'Diagnostics'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
              {isHi ? 'इन-हाउस डायग्नोस्टिक लैब' : 'In-House Diagnostic Lab'}
            </h2>
          </div>
          <a
            href="/lab"
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline self-start sm:self-auto"
          >
            {isHi ? 'लैब पोर्टल खोलें →' : 'Open Lab Portal →'}
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {services.map((svc) =>
            svc.featured ? (
              <div
                key={svc.name}
                className="card-mesh-cobalt rounded-2xl p-5 text-white shadow-lg shadow-blue-900/15 dark:shadow-black/35 dark:border dark:border-white/10 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center">
                    {svc.icon}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-white/15 px-2.5 py-0.5 rounded-full">
                    {svc.code}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-extrabold">{svc.name}</h3>
                  <p className="text-xs text-white/85 mt-1 leading-snug">{svc.detail}</p>
                </div>
                <a
                  href="/lab"
                  className="text-[11px] font-bold text-white/95 hover:underline inline-flex items-center gap-1"
                >
                  {isHi ? 'लैब पोर्टल देखें →' : 'View Lab Portal →'}
                </a>
              </div>
            ) : (
              <div
                key={svc.name}
                className="bg-white dark:bg-[#0f1932] border border-slate-200/80 dark:border-slate-700/70 rounded-2xl p-5 shadow-sm hover:shadow-md dark:hover:border-blue-500/50 hover:-translate-y-0.5 transition flex flex-col justify-between gap-4 group"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center transition-colors">
                    {svc.icon}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full">
                    {svc.code}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{svc.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">{svc.detail}</p>
                </div>
                <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                  {isHi ? 'इन-हाउस सुविधा' : 'In-House Facility'}
                </span>
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  )
}
