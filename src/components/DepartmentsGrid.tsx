'use client'

import { useState, type ComponentType } from 'react'
import { useTranslation } from '@/lib/i18n'
import {
  LungsIcon,
  HeartPulseIcon,
  StethoscopeIcon,
  BrainIcon,
  MicroscopeIcon,
  ActivityIcon,
  BoneIcon,
  BabyIcon,
  DropIcon,
  TestTubeIcon,
} from '@/components/icons/MedicalIcons'
import type { IconProps } from '@/components/icons/MedicalIcons'

type Item = {
  code: string
  en: string
  hi: string
  desc: string
  icon: ComponentType<IconProps>
}

const specialities: Item[] = [
  {
    code: 'ROBOTIC',
    en: 'Robotic Surgery',
    hi: 'रोबोटिक सर्जरी',
    desc: 'Advanced precision surgical procedures',
    icon: ActivityIcon,
  },
  {
    code: 'ONCO',
    en: 'Cancer Care / Oncology',
    hi: 'कैंसर देखभाल',
    desc: 'Comprehensive cancer treatment & chemotherapy',
    icon: MicroscopeIcon,
  },
  {
    code: 'CARDIO',
    en: 'Cardiac Sciences',
    hi: 'कार्डियक विज्ञान',
    desc: 'Heart check-ups, ECG & cardiac surgery',
    icon: HeartPulseIcon,
  },
  {
    code: 'ORTHO',
    en: 'Orthopaedics & Joint Replacement',
    hi: 'हड्डी और जोड़ प्रत्यारोपण',
    desc: 'Joint replacement, bone & muscle care',
    icon: BoneIcon,
  },
  {
    code: 'NEURO',
    en: 'Neurosciences',
    hi: 'न्यूरोसाइंस',
    desc: 'Brain, spine and nervous system care',
    icon: BrainIcon,
  },
  {
    code: 'NEPHRO',
    en: 'Nephrology',
    hi: 'नेफ्रोलॉजी',
    desc: 'Kidney care, dialysis & renal evaluations',
    icon: DropIcon,
  },
  {
    code: 'INTERNAL',
    en: 'Internal Medicine',
    hi: 'आंतरिक चिकित्सा',
    desc: 'General health, diabetes & chronic disease',
    icon: StethoscopeIcon,
  },
  {
    code: 'OBGYN',
    en: 'Obstetrics And Gynaecology',
    hi: 'प्रसव और स्त्री रोग',
    desc: 'Pregnancy care, deliveries & women health',
    icon: BabyIcon,
  },
]

const procedures: Item[] = [
  {
    code: 'BYPASS',
    en: 'Coronary Artery Bypass Graft (CABG)',
    hi: 'बाइपास सर्जरी',
    desc: 'Open heart surgery for blocked arteries',
    icon: HeartPulseIcon,
  },
  {
    code: 'KNEE',
    en: 'Total Knee Replacement',
    hi: 'घुटना प्रत्यारोपण',
    desc: 'Advanced joint replacement surgery',
    icon: BoneIcon,
  },
  {
    code: 'DIALYSIS',
    en: 'Hemodialysis',
    hi: 'हेमोडायलिसिस',
    desc: 'Regular blood purification for kidney failure',
    icon: DropIcon,
  },
  {
    code: 'MRI',
    en: 'Advanced MRI & CT Diagnostics',
    hi: 'एमआरआई और सीटी स्कैन',
    desc: 'High-resolution imaging & diagnostics',
    icon: MicroscopeIcon,
  },
  {
    code: 'LAPAROSCOPY',
    en: 'Advanced Laparoscopic Surgery',
    hi: 'लैप्रोस्कोपिक सर्जरी',
    desc: 'Minimally invasive abdominal surgery',
    icon: ActivityIcon,
  },
  {
    code: 'CATARACT',
    en: 'Phacoemulsification Cataract Surgery',
    hi: 'मोतियाबिंद सर्जरी',
    desc: 'Painless vision restoration',
    icon: StethoscopeIcon,
  },
]

export default function DepartmentsGrid() {
  const { language } = useTranslation()
  const [activeTab, setActiveTab] = useState<'specialities' | 'procedures'>('specialities')

  const currentItems = activeTab === 'specialities' ? specialities : procedures

  return (
    <section id="departments" className="relative py-16 lg:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-8">
          Specialities & Procedures
        </h2>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 mb-10 gap-8">
          <button
            onClick={() => setActiveTab('specialities')}
            className={`pb-4 text-lg font-bold transition-all relative ${
              activeTab === 'specialities'
                ? 'text-teal-600 border-b-2 border-teal-600 -mb-[2px]'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Specialities
          </button>
          <button
            onClick={() => setActiveTab('procedures')}
            className={`pb-4 text-lg font-bold transition-all relative ${
              activeTab === 'procedures'
                ? 'text-teal-600 border-b-2 border-teal-600 -mb-[2px]'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Procedures
          </button>
        </div>

        {/* Grid layout similar to Max sample */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8">
          {currentItems.map((item) => {
            const Icon = item.icon
            return (
              <a
                key={item.code}
                href="#appointment-booking"
                className="group flex items-start gap-4 p-3 rounded-2xl hover:bg-slate-50 transition"
              >
                <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                  <Icon size={24} />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-teal-600 transition">
                    {language === 'hi' ? item.hi : item.en}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                </div>
              </a>
            )
          })}
        </div>

        {/* View all link */}
        <div className="mt-12">
          <a
            href="#appointment-booking"
            className="inline-flex items-center gap-2 text-sm font-bold text-teal-600 hover:text-teal-700 transition"
          >
            View all <span className="text-lg leading-none">&gt;</span>
          </a>
        </div>
      </div>
    </section>
  )
}
