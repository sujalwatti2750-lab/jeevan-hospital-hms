'use client'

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

const specialties = [
  {
    code: 'ASTHMA',
    en: 'Asthma Care',
    hi: 'दमा देखभाल',
    desc: 'Respiratory conditions, inhaler therapy & lung function testing',
    icon: <LungsIcon size={20} className="text-teal-600" />,
  },
  {
    code: 'HYPERTENSION',
    en: 'Hypertension Clinic',
    hi: 'हाई ब्लड प्रेशर सेवा',
    desc: 'Blood pressure monitoring, lifestyle & medication guidance',
    icon: <HeartPulseIcon size={20} className="text-teal-600" />,
  },
  {
    code: 'DIABETES',
    en: 'Diabetes Care',
    hi: 'मधुमेह देखभाल',
    desc: 'Sugar management, insulin therapy & regular OPD follow-up',
    icon: <StethoscopeIcon size={20} className="text-teal-600" />,
  },
  {
    code: 'CARDIO',
    en: 'Cardiology Centre',
    hi: 'कार्डियोलॉजी सेवा',
    desc: 'Heart check-ups, ECG, chest X-ray & cardiac consultations',
    icon: <HeartPulseIcon size={20} className="text-teal-600" />,
  },
  {
    code: 'NEPHRO',
    en: 'Nephrology (Kidney)',
    hi: 'किडनी सेवा',
    desc: 'Kidney disease evaluation, urine & blood tests, guidance',
    icon: <DropIcon size={20} className="text-teal-600" />,
  },
  {
    code: 'EPILEPSY',
    en: 'Epilepsy & Neurology',
    hi: 'एपिलेसी सेवा',
    desc: 'Seizure management, EEG-based assessment & medication',
    icon: <BrainIcon size={20} className="text-teal-600" />,
  },
  {
    code: 'STROKE',
    en: 'Stroke Care',
    hi: 'स्ट्रोक देखभाल',
    desc: 'Early intervention, rehabilitation & neurological follow-up',
    icon: <ActivityIcon size={20} className="text-teal-600" />,
  },
  {
    code: 'DERM',
    en: 'Dermatology',
    hi: 'त्वचा विज्ञान',
    desc: 'Skin, hair & nail disorders with modern treatments',
    icon: <MicroscopeIcon size={20} className="text-teal-600" />,
  },
  {
    code: 'ORTHO',
    en: 'Orthopedics',
    hi: 'हड्डी सेवा',
    desc: 'Bone, joint & muscle care; fracture management with X-ray',
    icon: <BoneIcon size={20} className="text-teal-600" />,
  },
  {
    code: 'GASTRO',
    en: 'Gastroenterology',
    hi: 'पाचन सेवा',
    desc: 'Digestive issues, lack of appetite & liver care support',
    icon: <TestTubeIcon size={20} className="text-teal-600" />,
  },
  {
    code: 'MIGRAINE',
    en: 'Migraine & Headache Clinic',
    hi: 'माइग्रेन सेवा',
    desc: 'Frequent headaches, pain management & preventive care',
    icon: <BrainIcon size={20} className="text-teal-600" />,
  },
  {
    code: 'URINARY',
    en: 'Urinary Care',
    hi: 'मूत्र सेवा',
    desc: 'Urinary tract evaluation, infection tests & management',
    icon: <DropIcon size={20} className="text-teal-600" />,
  },
  {
    code: 'OBGYN',
    en: 'Obstetrics & Gynaecology',
    hi: 'प्रसव और स्त्री रोग',
    desc: 'Pregnancy care, deliveries & women\'s health services',
    icon: <BabyIcon size={20} className="text-teal-600" />,
  },
]

export default function DepartmentsGrid() {
  const { language } = useTranslation()

  return (
    <section id="departments" className="bg-slate-50 py-12 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-3">
          <div>
            <span className="text-teal-600 font-black text-[10px] uppercase tracking-widest">Medical Excellence</span>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
              Specialities & Procedures
            </h2>
          </div>
          <a
            href="#appointment-booking"
            className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-slate-900 hover:text-teal-600 transition"
          >
            Book Appointment Across Departments →
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {specialties.map((s) => (
            <a
              key={s.code}
              href="#appointment-booking"
              className="group bg-white border border-slate-200 rounded-xl p-3.5 hover:border-teal-500 hover:shadow-md transition-all duration-200 flex flex-col"
            >
              <div className="flex items-center justify-between mb-2.5">
                <div className="w-9 h-9 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition-all">
                  {s.icon}
                </div>
                <span className="text-[9px] font-black tracking-widest bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full uppercase">
                  {s.code}
                </span>
              </div>
              <h3 className="font-bold text-slate-900 text-xs leading-tight group-hover:text-teal-700 transition">
                {language === 'hi' ? s.hi : s.en}
              </h3>
              <p className="text-[10px] text-slate-500 mt-1 leading-snug line-clamp-2">
                {s.desc}
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
