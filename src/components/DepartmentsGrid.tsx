'use client'

import { useState, type ComponentType } from 'react'
import { useTranslation } from '@/lib/i18n'
import {
  LungsIcon,
  HeartPulseIcon,
  StethoscopeIcon,
  BrainIcon,
  ActivityIcon,
  BoneIcon,
  BabyIcon,
  DropIcon,
  TestTubeIcon,
} from '@/components/icons/MedicalIcons'
import type { IconProps } from '@/components/icons/MedicalIcons'

type CardVariant = 'white' | 'coral' | 'cobalt'

type TreatmentItem = {
  code: string
  category: 'medicine' | 'gynaecology'
  badgeEn: string
  badgeHi: string
  en: string
  hi: string
  descEn: string
  descHi: string
  icon: ComponentType<IconProps>
  variant: CardVariant
}

const treatments: TreatmentItem[] = [
  {
    code: 'CARDIO',
    category: 'medicine',
    badgeEn: 'Heart Care',
    badgeHi: 'हृदय रोग',
    en: 'Heart Attack & Cardiac Care',
    hi: 'हार्ट अटैक का ईलाज',
    descEn: 'Cardiac evaluation, 12-lead ECG & heart attack management.',
    descHi: 'हृदय जांच, 12-लीड ईसीजी और हार्ट अटैक का विशेषज्ञ ईलाज।',
    icon: HeartPulseIcon,
    variant: 'white',
  },
  {
    code: 'STROKE',
    category: 'medicine',
    badgeEn: 'Brain & Nerves',
    badgeHi: 'मस्तिष्क एवं नस',
    en: 'Paralysis & Epilepsy Care',
    hi: 'लकवा व मिर्गी का ईलाज',
    descEn: 'Medical management for stroke, paralysis, epilepsy & seizures.',
    descHi: 'लकवा, स्ट्रोक, मिर्गी और दौरे का नियमित चिकित्सकीय ईलाज।',
    icon: BrainIcon,
    variant: 'coral',
  },
  {
    code: 'OBGYN',
    category: 'gynaecology',
    badgeEn: 'Women’s Health',
    badgeHi: 'महिला स्वास्थ्य',
    en: 'Obstetrics & Gynaecology',
    hi: 'स्त्री रोग विशेषज्ञ',
    descEn: 'Dedicated antenatal, maternity & women’s care by Dr. Suman Nag.',
    descHi: 'डॉ. सुमन नाग द्वारा गर्भावस्था, प्रसव एवं महिला रोगों का ईलाज।',
    icon: BabyIcon,
    variant: 'white',
  },
  {
    code: 'DIABETES',
    category: 'medicine',
    badgeEn: 'Chronic Care',
    badgeHi: 'नियमित देखभाल',
    en: 'Diabetes & Blood Pressure',
    hi: 'मधुमेह (शुगर) व ब्लड प्रेशर',
    descEn: 'Long-term blood sugar, hypertension monitoring & complication care.',
    descHi: 'शुगर, हाई ब्लड प्रेशर की जांच और दीर्घकालिक नियंत्रण।',
    icon: TestTubeIcon,
    variant: 'cobalt',
  },
  {
    code: 'ASTHMA',
    category: 'medicine',
    badgeEn: 'Respiratory',
    badgeHi: 'श्वसन रोग',
    en: 'Asthma & Breathing Care',
    hi: 'श्वॉस व दमा रोग का ईलाज',
    descEn: 'Asthma, breathing difficulty & chronic respiratory management.',
    descHi: 'दमा, सांस फूलना और श्वॉस संबंधी समस्याओं का ईलाज।',
    icon: LungsIcon,
    variant: 'white',
  },
  {
    code: 'NEPHRO',
    category: 'medicine',
    badgeEn: 'Renal & Urinary',
    badgeHi: 'किडनी एवं मूत्र',
    en: 'Kidney & Urinary Care',
    hi: 'किडनी व पेशाब में जलन',
    descEn: 'Kidney evaluation, renal care & urinary tract infection treatment.',
    descHi: 'किडनी रोग की जांच, देखभाल और पेशाब में जलन का ईलाज।',
    icon: DropIcon,
    variant: 'white',
  },
  {
    code: 'ORTHO',
    category: 'medicine',
    badgeEn: 'Pain Relief',
    badgeHi: 'दर्द निवारण',
    en: 'Back & Joint Pain',
    hi: 'कमर दर्द व जोड़ों का दर्द',
    descEn: 'Medical evaluation and relief for backache, arthritis & joint pain.',
    descHi: 'कमर दर्द, गठिया और जोड़ों के दर्द का परीक्षण एवं ईलाज।',
    icon: BoneIcon,
    variant: 'white',
  },
  {
    code: 'GASTRO',
    category: 'medicine',
    badgeEn: 'Digestive',
    badgeHi: 'पाचन रोग',
    en: 'Stomach & Digestive Care',
    hi: 'उदर रोग का ईलाज',
    descEn: 'Treatment for acidity, liver, abdominal & digestive disorders.',
    descHi: 'गैस, एसिडिटी, लीवर और पेट से जुड़ी बीमारियों का ईलाज।',
    icon: StethoscopeIcon,
    variant: 'coral',
  },
  {
    code: 'MIGRAINE',
    category: 'medicine',
    badgeEn: 'Headache Clinic',
    badgeHi: 'सिर दर्द',
    en: 'Migraine & Headache',
    hi: 'माइग्रेन (सिर दर्द) का ईलाज',
    descEn: 'Diagnosis and preventive care for chronic headache & migraine.',
    descHi: 'पुराने सिर दर्द और माइग्रेन का जांच एवं बचाव ईलाज।',
    icon: ActivityIcon,
    variant: 'white',
  },
  {
    code: 'DERM',
    category: 'medicine',
    badgeEn: 'Dermatology',
    badgeHi: 'चर्म रोग',
    en: 'Skin Diseases',
    hi: 'चर्म रोग का ईलाज',
    descEn: 'Medical treatment for skin infections, allergies & rashes.',
    descHi: 'त्वचा संक्रमण, एलर्जी और चर्म रोगों का चिकित्सकीय ईलाज।',
    icon: StethoscopeIcon,
    variant: 'white',
  },
]

export default function DepartmentsGrid() {
  const { language } = useTranslation()
  const isHi = language === 'hi'
  const [activeTab, setActiveTab] = useState<'all' | 'medicine' | 'gynaecology'>('all')
  const [showAll, setShowAll] = useState(false)

  const filtered =
    activeTab === 'all' ? treatments : treatments.filter((item) => item.category === activeTab)
  const visibleItems = showAll || activeTab !== 'all' ? filtered : filtered.slice(0, 6)

  return (
    <section id="departments" className="py-5 sm:py-6 bg-white dark:bg-[#060b18] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F4F7FC] dark:bg-[#0d152a] rounded-[2rem] p-5 sm:p-8 lg:p-9 border border-slate-200/60 dark:border-slate-800/80 transition-colors">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2.5 text-blue-600 dark:text-blue-400 text-[11px] font-bold uppercase tracking-[0.2em]">
                <span className="w-6 h-px bg-blue-600 dark:bg-blue-400" />
                <span>{isHi ? 'ईलाज एवं सुविधाएं' : 'Our Specialities'}</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-2">
                {isHi ? (
                  <>
                    हमारी स्वास्थ्य सेवाएं <br className="hidden sm:block" />
                    एवं ईलाज सुविधाएं
                  </>
                ) : (
                  <>
                    Explore Our Range of <br className="hidden sm:block" />
                    Healthcare Services
                  </>
                )}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'medicine', 'gynaecology'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                    activeTab === tab
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                      : 'bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400'
                  }`}
                >
                  {tab === 'all'
                    ? isHi
                      ? 'सभी सेवाएं'
                      : 'All Services'
                    : tab === 'medicine'
                    ? isHi
                      ? 'एम.डी. मेडिसिन'
                      : 'MD Medicine'
                    : isHi
                    ? 'स्त्री रोग'
                    : 'Gynaecology'}
                </button>
              ))}
              {activeTab === 'all' && (
                <button
                  onClick={() => setShowAll((prev) => !prev)}
                  className="px-4 py-2 rounded-full text-xs font-bold bg-white dark:bg-slate-800/80 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/40 hover:bg-blue-50 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  {showAll
                    ? isHi
                      ? 'कम देखें'
                      : 'Show Less'
                    : isHi
                    ? `सभी देखें (${treatments.length})`
                    : `View All (${treatments.length})`}
                </button>
              )}
            </div>
          </div>

          {/* Mixed White & Gradient Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleItems.map((item) => {
              const Icon = item.icon
              const isGradient = item.variant === 'coral' || item.variant === 'cobalt'

              if (isGradient) {
                return (
                  <a
                    key={item.code}
                    href="#appointment-booking"
                    className={`${
                      item.variant === 'coral' ? 'card-mesh-coral' : 'card-mesh-cobalt'
                    } rounded-3xl p-6 sm:p-7 text-white flex flex-col justify-between min-h-[220px] shadow-lg shadow-blue-900/10 dark:shadow-black/30 dark:border dark:border-white/10 hover:-translate-y-1 transition-all duration-300 group`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold bg-white/20 backdrop-blur-md border border-white/25 px-3 py-1 rounded-full">
                        {isHi ? item.badgeHi : item.badgeEn}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                        <Icon size={20} />
                      </div>
                    </div>

                    <div className="mt-8">
                      <h3 className="text-xl font-extrabold leading-snug">
                        {isHi ? item.hi : item.en}
                      </h3>
                      <p className="text-xs text-white/85 mt-2.5 leading-relaxed">
                        {isHi ? item.descHi : item.descEn}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-bold mt-4 group-hover:translate-x-1 transition-transform">
                        {isHi ? 'परामर्श बुक करें →' : 'Book Consultation →'}
                      </span>
                    </div>
                  </a>
                )
              }

              return (
                <a
                  key={item.code}
                  href="#appointment-booking"
                  className="bg-white dark:bg-[#111c36] rounded-3xl p-6 sm:p-7 border border-slate-200/70 dark:border-slate-700/70 shadow-sm hover:shadow-xl hover:shadow-blue-900/5 dark:hover:border-blue-500/50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[220px] group"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <Icon size={22} />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                      {isHi ? item.badgeHi : item.badgeEn}
                    </span>
                  </div>

                  <div className="mt-6">
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                      {isHi ? item.hi : item.en}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                      {isHi ? item.descHi : item.descEn}
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 mt-4 group-hover:translate-x-1 transition-transform">
                      {isHi ? 'परामर्श बुक करें →' : 'Book Consultation →'}
                    </span>
                  </div>
                </a>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
