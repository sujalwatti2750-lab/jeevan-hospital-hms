'use client'

import Link from 'next/link'
import { PhoneCallIcon } from '@/components/icons/MedicalIcons'
import { useTranslation } from '@/lib/i18n'

export default function Footer() {
  const { language } = useTranslation()
  const isHi = language === 'hi'

  const specialties = isHi
    ? ['दमा रोग', 'ब्लड प्रेशर', 'मधुमेह (शुगर)', 'हार्ट अटैक', 'किडनी रोग', 'मिर्गी रोग', 'लकवा', 'चर्म रोग']
    : ['Asthma Care', 'Hypertension', 'Diabetes', 'Heart Attack Care', 'Nephrology', 'Epilepsy', 'Stroke Care', 'Dermatology']

  const services = isHi
    ? ['कमर व जोड़ों का दर्द', 'उदर रोग', 'माइग्रेन (सिर दर्द)', 'पेशाब में जलन', 'स्त्री रोग विशेषज्ञ', 'सोनोग्राफी', 'एक्स-रे एवं ईसीजी', 'पैथोलॉजी लैब']
    : ['Back & Joint Pain', 'Gastroenterology', 'Migraine Clinic', 'Urinary Care', 'Obstetrics & Gynae', 'Sonography (Ultrasound)', 'X-Ray & ECG', 'Pathology Lab']

  return (
    <footer className="bg-slate-950 dark:bg-[#02050e] text-slate-300 pt-10 pb-7 border-t-4 border-blue-600 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          {/* Specialties */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wide mb-4 border-b-2 border-blue-600 pb-2 inline-block">
              {isHi ? 'प्रमुख ईलाज' : 'Specialities'}
            </h3>
            <ul className="space-y-2 text-sm">
              {specialties.map((s) => (
                <li key={s}>
                  <a href="#departments" className="hover:text-blue-400 transition flex items-start gap-2">
                    <span className="text-blue-500 text-xs mt-0.5">•</span>
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wide mb-4 border-b-2 border-blue-600 pb-2 inline-block">
              {isHi ? 'हमारी सुविधाएं' : 'Our Services'}
            </h3>
            <ul className="space-y-2 text-sm">
              {services.map((s) => (
                <li key={s}>
                  <a href="#services" className="hover:text-blue-400 transition flex items-start gap-2">
                    <span className="text-blue-500 text-xs mt-0.5">•</span>
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wide mb-4 border-b-2 border-blue-600 pb-2 inline-block">
              {isHi ? 'उपयोगी लिंक' : 'Useful Links'}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-blue-400 transition flex items-start gap-2">
                  <span className="text-blue-500 text-xs mt-0.5">•</span>
                  {isHi ? 'होम' : 'Home'}
                </Link>
              </li>
              <li>
                <a href="#appointment-booking" className="hover:text-blue-400 transition flex items-start gap-2">
                  <span className="text-blue-500 text-xs mt-0.5">•</span>
                  {isHi ? 'अपॉइंटमेंट बुक करें' : 'Book Appointment'}
                </a>
              </li>
              <li>
                <a href="#callback-request" className="hover:text-blue-400 transition flex items-start gap-2">
                  <span className="text-blue-500 text-xs mt-0.5">•</span>
                  {isHi ? 'कॉल बैक अनुरोध' : 'Callback Request'}
                </a>
              </li>
              <li>
                <Link href="/queue" className="hover:text-blue-400 transition flex items-start gap-2">
                  <span className="text-blue-500 text-xs mt-0.5">•</span>
                  {isHi ? 'लाइव टीवी कतार' : 'Live TV Queue'}
                </Link>
              </li>
              <li>
                <Link href="/patient" className="hover:text-blue-400 transition flex items-start gap-2">
                  <span className="text-blue-500 text-xs mt-0.5">•</span>
                  {isHi ? 'मरीज़ पोर्टल' : 'Patient Portal'}
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-blue-400 transition flex items-start gap-2">
                  <span className="text-blue-500 text-xs mt-0.5">•</span>
                  {isHi ? 'स्टाफ लॉगिन' : 'Staff Login'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wide mb-4 border-b-2 border-blue-600 pb-2 inline-block">
              {isHi ? 'संपर्क करें' : 'Contact Us'}
            </h3>
            <address className="not-italic space-y-3 text-sm">
              <p className="text-slate-400 leading-relaxed">
                {isHi
                  ? 'मेन रोड कोण्डागांव, रायपुर नाका के पास, छत्तीसगढ़ 494226'
                  : 'Main Road Kondagaon, Near Raipur Naka, Chhattisgarh 494226'}
              </p>
              <p className="flex items-start gap-2">
                <PhoneCallIcon className="w-5 h-5 text-blue-400 shrink-0" />
                <span className="flex flex-wrap gap-x-3 gap-y-0.5">
                  <a href="tel:7974503182" className="hover:text-blue-400 transition">
                    7974503182
                  </a>
                  <a href="tel:9509643085" className="hover:text-blue-400 transition">
                    9509643085
                  </a>
                </span>
              </p>
              <p className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 bg-red-600/20 border border-red-500/40 text-red-300 font-bold px-2 py-0.5 rounded text-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                  {isHi ? '24×7 आपातकालीन' : '24×7 Emergency'}
                </span>
              </p>
            </address>
          </div>
        </div>

        {/* Brand bar */}
        <div className="border-t border-slate-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center font-black text-sm text-white">
              {isHi ? 'जी' : 'JH'}
            </div>
            <div>
              <p className="text-sm font-bold text-white">
                {isHi ? 'जीवन हॉस्पिटल' : 'Jeevan Hospital'}
              </p>
              <p className="text-[11px] text-slate-500">
                {isHi ? 'कोण्डागांव, छत्तीसगढ़' : 'Kondagaon, Chhattisgarh'}
              </p>
            </div>
          </div>
          <div className="text-center md:text-right">
            <p className="text-xs text-slate-500">
              {isHi
                ? '© 2026 जीवन हॉस्पिटल, कोण्डागांव। सर्वाधिकार सुरक्षित।'
                : '© 2026 Jeevan Hospital, Kondagaon. All rights reserved.'}
            </p>
            <p className="text-[11px] text-slate-600 mt-1">
              {isHi
                ? 'पीसी एवं पीएनडीटी अधिनियम 1994 अनुरूप संस्थान। प्रसव पूर्व लिंग निर्धारण सख्त वर्जित है।'
                : 'PC & PNDT Act 1994 compliant facility. Prenatal sex determination strictly prohibited.'}
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
