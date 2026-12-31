'use client'
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { getRegistry, type RegistryEntry } from '@/lib/registry'
import { useTranslation } from '@/lib/i18n'

const photos: Record<string, string> = {
  'Dr. Suman Nag': '/doctors/doctor-a.png',
  'Dr. O.P. Nag': '/doctors/doctor-b.png',
}

const credentials: Record<
  string,
  {
    nameHi: string
    metaHi: string
    badgeEn: string
    badgeHi: string
    degEn: string
    degHi: string
    collegeEn: string
    collegeHi: string
  }
> = {
  'Dr. O.P. Nag': {
    nameHi: 'डॉ. ओ.पी. नाग',
    metaHi: 'जनरल मेडिसिन',
    badgeEn: 'MD Medicine',
    badgeHi: 'एम.डी. मेडिसिन',
    degEn: 'MBBS (Raipur Medical College)',
    degHi: 'एम.बी.बी.एस. (रायपुर मेडिकल कॉलेज)',
    collegeEn: 'MD Medicine (SMS Jaipur)',
    collegeHi: 'एम.डी. मेडिसिन (एस.एम.एस. जयपुर)',
  },
  'Dr. Suman Nag': {
    nameHi: 'डॉ. सुमन नाग',
    metaHi: 'स्त्री एवं प्रसूति रोग',
    badgeEn: 'Gynaecologist',
    badgeHi: 'स्त्री रोग विशेषज्ञ',
    degEn: 'MBBS (Pt. J.N.M., Raipur)',
    degHi: 'एम.बी.बी.एस. (पं. जे.एन.एम., रायपुर)',
    collegeEn: 'Obstetrics & Gynaecology',
    collegeHi: 'स्त्री रोग विशेषज्ञ · प्रसूति एवं महिला स्वास्थ्य',
  },
}

function initialsOf(name: string): string {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}

export default function DoctorsSection() {
  const { language } = useTranslation()
  const isHi = language === 'hi'
  const [doctors, setDoctors] = useState<RegistryEntry[]>([])

  useEffect(() => {
    const registry = getRegistry()
    const doctorsList = registry.filter((e) => e.role === 'doctor' && e.verified)
    setDoctors(doctorsList)
  }, [])

  const doctorsList =
    doctors.length > 0
      ? doctors
      : [
          {
            id: 'DOC-002',
            role: 'doctor' as const,
            name: 'Dr. O.P. Nag',
            photo: '',
            verified: true,
            meta: 'General Medicine',
            createdAt: '2026-01-01',
            password: '1111',
            phone: '7974503182',
            isPresent: true,
            createdBy: 'system',
            updatedAt: '2026-01-01',
          },
          {
            id: 'DOC-001',
            role: 'doctor' as const,
            name: 'Dr. Suman Nag',
            photo: '',
            verified: true,
            meta: 'Gynaecology',
            createdAt: '2026-01-01',
            password: '1111',
            phone: '9509643085',
            isPresent: true,
            createdBy: 'system',
            updatedAt: '2026-01-01',
          },
        ]

  return (
    <section id="doctors" className="py-6 sm:py-8 bg-white dark:bg-[#060b18] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <div className="flex items-center gap-2.5 text-blue-600 dark:text-blue-400 text-[11px] font-bold uppercase tracking-[0.2em]">
              <span className="w-6 h-px bg-blue-600 dark:bg-blue-400" />
              <span>{isHi ? 'हमारे विशेषज्ञ' : 'Our Specialists'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-2">
              {isHi ? 'हमारे प्रमुख चिकित्सक' : 'Our Key Healthcare Specialists'}
            </h2>
          </div>

          <a
            href="#appointment-booking"
            className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-6 py-3 rounded-full shadow-lg shadow-blue-500/20 transition self-start sm:self-auto"
          >
            {isHi ? 'ओपीडी परामर्श बुक करें' : 'Book OPD Consultation'}
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {doctorsList.map((doc) => {
            const photo = photos[doc.name]
            const cred = credentials[doc.name]
            return (
              <div
                key={doc.id}
                className="bg-white dark:bg-[#0f1932] rounded-[2rem] p-4 border border-slate-200/80 dark:border-slate-700/70 shadow-sm hover:shadow-2xl hover:shadow-blue-900/10 dark:hover:border-blue-500/50 hover:-translate-y-1 transition-all duration-300 group flex flex-col"
              >
                {/* Soft Pastel Mesh Portrait Frame */}
                <div className="portrait-mesh relative h-72 rounded-[1.5rem] overflow-hidden flex items-end justify-center">
                  {photo ? (
                    <Image
                      src={photo}
                      alt={isHi && cred ? cred.nameHi : doc.name}
                      fill
                      className="object-contain object-bottom drop-shadow-xl group-hover:scale-[1.03] transition duration-500"
                    />
                  ) : (
                    <div className="m-auto w-24 h-24 rounded-full bg-white/60 dark:bg-slate-900/60 backdrop-blur-md flex items-center justify-center text-3xl font-black text-blue-700 dark:text-blue-300">
                      {initialsOf(doc.name)}
                    </div>
                  )}
                  <span className="absolute bottom-3 left-3 bg-white/90 dark:bg-slate-900/85 backdrop-blur-md text-blue-700 dark:text-blue-300 text-[11px] font-bold px-3 py-1 rounded-full shadow-sm border border-white/60 dark:border-slate-700">
                    {cred ? (isHi ? cred.badgeHi : cred.badgeEn) : doc.meta ?? (isHi ? 'विशेषज्ञ' : 'Specialist')}
                  </span>
                </div>

                {/* Details */}
                <div className="px-2 pt-5 pb-2 flex-1 flex flex-col">
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {isHi && cred ? cred.nameHi : doc.name}
                  </h3>
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
                    {isHi && cred ? cred.metaHi : doc.meta}
                  </p>

                  {cred && (
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {isHi ? cred.degHi : cred.degEn}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">
                        {isHi ? cred.collegeHi : cred.collegeEn}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 pt-2 flex items-center gap-2.5">
                    <a
                      href="#appointment-booking"
                      className="btn-gradient flex-1 text-center text-white text-xs font-bold py-3 rounded-full shadow-md shadow-blue-500/20 transition"
                    >
                      {isHi ? 'अपॉइंटमेंट बुक करें' : 'Book Appointment'}
                    </a>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
