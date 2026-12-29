'use client'

import Link from 'next/link'
import { PhoneCallIcon, ShieldCheckIcon } from '@/components/icons/MedicalIcons'
import { useTranslation } from '@/lib/i18n'

const specialties = [
  'Asthma Care',
  'Hypertension',
  'Diabetes',
  'Cardiology',
  'Nephrology',
  'Epilepsy',
  'Stroke Care',
  'Dermatology',
]

const services = [
  'Orthopedics',
  'Gastroenterology',
  'Migraine Clinic',
  'Urinary Care',
  'Obstetrics & Gynae',
  'Sonography (Ultrasound)',
  'X-Ray & ECG',
  'Pathology Lab',
]

export default function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="bg-slate-950 text-slate-300 pt-14 pb-8 border-t-4 border-teal-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          {/* Specialties */}
          <div>
            <h3 className="text-white font-black text-sm uppercase tracking-wide mb-4 border-b-2 border-teal-600 pb-2 inline-block">
              Super Specialities
            </h3>
            <ul className="space-y-2.5 text-sm">
              {specialties.map((s) => (
                <li key={s}>
                  <a
                    href="#departments"
                    className="hover:text-teal-400 transition flex items-start gap-2"
                  >
                    <span className="text-teal-500 text-xs mt-0.5">•</span>
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-white font-black text-sm uppercase tracking-wide mb-4 border-b-2 border-teal-600 pb-2 inline-block">
              Our Services
            </h3>
            <ul className="space-y-2.5 text-sm">
              {services.map((s) => (
                <li key={s}>
                  <a
                    href="#services"
                    className="hover:text-teal-400 transition flex items-start gap-2"
                  >
                    <span className="text-teal-500 text-xs mt-0.5">•</span>
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-white font-black text-sm uppercase tracking-wide mb-4 border-b-2 border-teal-600 pb-2 inline-block">
              Useful Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-teal-400 transition flex items-start gap-2">
                  <span className="text-teal-500 text-xs mt-0.5">•</span>
                  Home
                </Link>
              </li>
              <li>
                <a href="#appointment-booking" className="hover:text-teal-400 transition flex items-start gap-2">
                  <span className="text-teal-500 text-xs mt-0.5">•</span>
                  Book Appointment
                </a>
              </li>
              <li>
                <a href="#callback-request" className="hover:text-teal-400 transition flex items-start gap-2">
                  <span className="text-teal-500 text-xs mt-0.5">•</span>
                  Callback Request
                </a>
              </li>
              <li>
                <Link href="/queue" className="hover:text-teal-400 transition flex items-start gap-2">
                  <span className="text-teal-500 text-xs mt-0.5">•</span>
                  Live TV Queue
                </Link>
              </li>
              <li>
                <Link href="/patient" className="hover:text-teal-400 transition flex items-start gap-2">
                  <span className="text-teal-500 text-xs mt-0.5">•</span>
                  Patient Portal
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-teal-400 transition flex items-start gap-2">
                  <span className="text-teal-500 text-xs mt-0.5">•</span>
                  Staff Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-black text-sm uppercase tracking-wide mb-4 border-b-2 border-teal-600 pb-2 inline-block">
              Contact Us
            </h3>
            <address className="not-italic space-y-3 text-sm">
              <p className="text-slate-400 leading-relaxed">{t('hospital.address')}</p>
              <p className="flex items-start gap-2">
                <PhoneCallIcon className="w-5 h-5 text-teal-400" />
                <span className="space-x-3">
                  <a href="tel:7974495288" className="hover:text-teal-400 transition">7974495288</a>
                  <a href="tel:9509643085" className="hover:text-teal-400 transition">9509643085</a>
                </span>
              </p>
              <p className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 bg-red-600/20 border border-red-500/40 text-red-300 font-bold px-2 py-0.5 rounded text-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse"></span>
                  24×7 Emergency
                </span>
              </p>
            </address>
          </div>
        </div>

        {/* Brand bar */}
        <div className="border-t border-slate-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center font-black text-sm text-white">
              JH
            </div>
            <div>
              <p className="text-sm font-bold text-white">{t('hospital.name')}</p>
              <p className="text-[11px] text-slate-500">A Multi-Specialty Hospital</p>
            </div>
          </div>
          <div className="text-center md:text-right">
            <p className="text-xs text-slate-500">© 2026 Jeevan Hospital, Kondagaon. All rights reserved.</p>
            <p className="text-[11px] text-slate-600 mt-1">
              PC & PNDT Act 1994 compliant facility. Prenatal sex determination strictly prohibited.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
