'use client'

import {
  HospitalBuildingIcon,
  MicroscopeIcon,
  HeartPulseIcon,
  StethoscopeIcon,
} from '@/components/icons/MedicalIcons'
import { useTranslation } from '@/lib/i18n'

export default function NetworkSection() {
  const { language } = useTranslation()
  const isHi = language === 'hi'

  const centers = [
    {
      title: isHi ? 'कोण्डागांव परिसर' : 'Kondagaon Facility',
      location: isHi ? 'रायपुर नाका के पास' : 'Near Raipur Naka',
      badge: isHi ? 'मुख्य' : 'HQ',
      icon: <HospitalBuildingIcon size={20} className="text-blue-400" />,
    },
    {
      title: isHi ? 'उन्नत जांच केंद्र' : 'Advanced Diagnostics',
      location: isHi ? 'इन-हाउस इमेजिंग' : 'In-House Imaging',
      badge: isHi ? 'लैब' : 'Lab',
      icon: <MicroscopeIcon size={20} className="text-blue-400" />,
    },
    {
      title: isHi ? 'गहन चिकित्सा' : 'Critical Care',
      location: isHi ? '24×7 आपातकालीन' : '24×7 Emergency',
      badge: isHi ? 'वार्ड' : 'Ward',
      icon: <HeartPulseIcon size={20} className="text-blue-400" />,
    },
    {
      title: isHi ? 'बाह्य रोगी सेवा' : 'Out-Patient Services',
      location: isHi ? 'मेडिसिन एवं स्त्री रोग ओपीडी' : 'Medicine & Gynae OPD',
      badge: isHi ? 'ओपीडी' : 'OPD',
      icon: <StethoscopeIcon size={20} className="text-blue-400" />,
    },
  ]

  return (
    <section className="bg-slate-900 dark:bg-[#040814] py-7 text-white border-y border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <span className="text-blue-400 font-bold text-[10px] uppercase tracking-[0.2em]">
              {isHi ? 'हमारा परिसर' : 'Our Infrastructure'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">
              {isHi ? 'अस्पताल सुविधाएं एवं परिसर' : 'Hospital Facilities & Campus'}
            </h2>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm max-w-md">
            {isHi
              ? 'कोण्डागांव में सुरक्षित और रोगी-केंद्रित देखभाल के लिए आधुनिक इन-हाउस व्यवस्था।'
              : 'Modern in-house infrastructure for safe, patient-centric care in Kondagaon.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {centers.map((c) => (
            <div
              key={c.title}
              className="bg-white/5 border border-white/10 rounded-2xl px-4 py-4 hover:bg-white/10 transition flex items-center gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center shrink-0">
                {c.icon}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-white truncate">{c.title}</h3>
                <p className="text-slate-400 text-xs truncate">{c.location}</p>
              </div>
              <span className="bg-white/10 text-[10px] font-bold uppercase tracking-wider text-slate-300 px-2.5 py-0.5 rounded-full shrink-0">
                {c.badge}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
