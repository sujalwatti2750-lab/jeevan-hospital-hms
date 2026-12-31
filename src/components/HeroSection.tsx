'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useTranslation } from '@/lib/i18n'

export default function HeroSection() {
  const { language } = useTranslation()
  const isHi = language === 'hi'

  return (
    <section className="bg-white dark:bg-[#060b18] pt-3 pb-1 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Signature Rounded Mesh-Gradient Hero Container */}
        <div className="hero-mesh relative rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden shadow-2xl shadow-blue-900/15 dark:border dark:border-white/10">
          {/* Soft light highlights */}
          <div
            className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-25"
            aria-hidden="true"
            style={{
              backgroundImage:
                'radial-gradient(circle at 75% 22%, rgba(255,255,255,0.65) 0%, transparent 45%)',
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 lg:gap-6 items-end px-4 sm:px-10 lg:px-14 pt-6 sm:pt-14 pb-0 sm:pb-8 lg:pb-0">
            {/* Left Column: Editorial Headline + Glass Floating Cards */}
            <div className="lg:col-span-7 pb-0 sm:pb-4 lg:pb-12 space-y-3.5 sm:space-y-6">
              <div className="flex items-center gap-2.5 sm:gap-3 text-white/90 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.2em]">
                <span className="w-6 sm:w-8 h-px bg-white/70 shrink-0" />
                <span className="truncate">
                  {isHi
                    ? 'कोण्डागांव, छत्तीसगढ़ · 24×7 सेवा'
                    : 'Kondagaon, Chhattisgarh · 24×7 Care'}
                </span>
              </div>

              <h1 className="text-[1.75rem] sm:text-5xl lg:text-[3.5rem] font-extrabold text-white leading-[1.12] sm:leading-[1.08] tracking-tight">
                {isHi ? (
                  <>
                    आधुनिक स्वास्थ्य सेवा में{' '}
                    <span className="sm:block">आपका विश्वसनीय साथी</span>
                  </>
                ) : (
                  <>
                    Your Trusted Partner in{' '}
                    <span className="sm:block">Modern Healthcare</span>
                  </>
                )}
              </h1>

              <p className="text-white/90 text-xs sm:text-base max-w-xl leading-relaxed font-medium">
                {isHi ? (
                  <>
                    <span className="sm:hidden">डॉ. ओ.पी. नाग (मेडिसिन) व डॉ. सुमन नाग (स्त्री रोग) द्वारा 24×7 ओपीडी एवं जांच सेवा।</span>
                    <span className="hidden sm:inline">जीवन हॉस्पिटल, कोण्डागांव में डॉ. ओ.पी. नाग (एम.डी. मेडिसिन) और डॉ. सुमन नाग (स्त्री रोग विशेषज्ञ) द्वारा ओपीडी, दीर्घकालिक रोग, मातृत्व और इन-हाउस जांच की समर्पित सुविधा।</span>
                  </>
                ) : (
                  <>
                    <span className="sm:hidden">Dr. O.P. Nag (MD Medicine) &amp; Dr. Suman Nag (Gynaecologist) — OPD &amp; in-house diagnostics.</span>
                    <span className="hidden sm:inline">At Jeevan Hospital, Kondagaon, Dr. O.P. Nag (MD Medicine) and Dr. Suman Nag (Gynaecologist) provide dedicated outpatient, chronic disease, maternity, and in-house diagnostic care.</span>
                  </>
                )}
              </p>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-0.5 sm:pt-1">
                <a
                  href="#appointment-booking"
                  className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-3.5 sm:px-7 py-2.5 sm:py-3.5 rounded-full font-bold text-xs sm:text-sm shadow-xl shadow-blue-900/30 transition active:scale-95 whitespace-nowrap"
                >
                  {isHi ? 'अपॉइंटमेंट बुक करें' : 'Book Appointment'}
                </a>
                <Link
                  href="/queue"
                  className="inline-flex items-center justify-center bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/40 text-white px-3.5 sm:px-6 py-2.5 sm:py-3.5 rounded-full font-bold text-xs sm:text-sm transition whitespace-nowrap"
                >
                  {isHi ? 'लाइव कतार →' : 'Live Queue →'}
                </Link>
              </div>

              {/* Frosted Glass Floating Info Cards */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 pt-1 sm:pt-3 max-w-xl">
                <div className="glass-hero-card rounded-2xl p-3 sm:p-5 text-white">
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white/80">
                    {isHi ? 'सीधी हेल्पलाइन' : 'Direct Helpline'}
                  </p>
                  <a
                    href="tel:7974503182"
                    className="block text-[15px] sm:text-3xl font-black tracking-tight mt-0.5 sm:mt-1 hover:underline whitespace-nowrap"
                  >
                    797450 3182
                  </a>
                  <p className="text-[10px] sm:text-xs text-white/85 mt-1 sm:mt-1.5 leading-snug">
                    <span className="sm:hidden">950964 3085</span>
                    <span className="hidden sm:inline">
                      {isHi
                        ? 'ओपीडी और 24×7 आपातकालीन सहायता के लिए 950964 3085 पर भी संपर्क करें।'
                        : 'Also reachable on 950964 3085 for OPD & 24×7 Emergency assistance.'}
                    </span>
                  </p>
                </div>

                <div className="glass-hero-card rounded-2xl p-3 sm:p-5 text-white flex flex-col justify-between">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <div className="flex -space-x-1.5 sm:-space-x-2 shrink-0">
                      <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-blue-600 border-2 border-white/80 flex items-center justify-center text-[9px] sm:text-[11px] font-black">
                        {isHi ? 'ओ' : 'ON'}
                      </span>
                      <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-rose-500 border-2 border-white/80 flex items-center justify-center text-[9px] sm:text-[11px] font-black">
                        {isHi ? 'सु' : 'SN'}
                      </span>
                    </div>
                    <span className="text-[10px] sm:text-[11px] font-bold bg-white/20 px-2 sm:px-2.5 py-0.5 rounded-full whitespace-nowrap">
                      {isHi ? '2 विशेषज्ञ' : '2 Doctors'}
                    </span>
                  </div>
                  <div className="mt-2 sm:mt-3">
                    <p className="text-xs sm:text-sm font-bold leading-snug">
                      {isHi ? 'डॉ. ओ.पी. एवं डॉ. सुमन नाग' : 'Dr. O.P. & Dr. Suman Nag'}
                    </p>
                    <p className="hidden sm:block text-xs text-white/85 mt-0.5">
                      {isHi ? 'एम.डी. मेडिसिन एवं स्त्री रोग ओपीडी' : 'MD Medicine & Gynaecology OPD'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Doctor Portrait + Monochromatic Liquid Glass Nameplate */}
            <div className="lg:col-span-5 relative flex flex-col items-center justify-end min-h-[210px] sm:min-h-[430px] lg:min-h-[540px]">
              <Image
                src="/doctors/doctor-b.png"
                alt={isHi ? 'डॉ. ओ.पी. नाग — एम.डी. मेडिसिन, जीवन हॉस्पिटल' : 'Dr. O.P. Nag — MD Medicine, Jeevan Hospital'}
                fill
                priority
                className="object-contain object-bottom drop-shadow-[0_24px_35px_rgba(15,23,42,0.28)]"
              />

              {/* Bottom-center monochromatic liquid glass nameplate */}
              <div className="absolute inset-x-0 bottom-2.5 sm:bottom-4 z-20 flex justify-center px-3 sm:px-4">
                <div className="liquid-glass-card px-4 sm:px-7 py-1.5 sm:py-2.5 rounded-full text-center">
                  <p className="text-sm sm:text-lg font-extrabold leading-tight tracking-tight text-neutral-900 dark:text-white">
                    {isHi ? 'डॉ. ओ.पी. नाग' : 'Dr. O.P. Nag'}
                  </p>
                  <p className="text-[10px] sm:text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 mt-0.5">
                    {isHi
                      ? 'एम.बी.बी.एस. · एम.डी. मेडिसिन (एस.एम.एस. जयपुर)'
                      : 'MBBS · MD Medicine (SMS Jaipur)'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Oversized Running Brand Marquee Strip */}
      <div
        className="overflow-hidden select-none py-3.5 sm:py-4 border-b border-slate-100 dark:border-slate-800/80"
        aria-hidden="true"
      >
        <div className="animate-marquee flex items-center text-slate-200/80 dark:text-slate-700/60 font-black text-3xl sm:text-5xl lg:text-6xl tracking-tight">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex items-center gap-8 sm:gap-12 pr-8 sm:pr-12 whitespace-nowrap shrink-0"
            >
              <span>{isHi ? 'जीवन हॉस्पिटल' : 'JEEVAN HOSPITAL'}</span>
              <span className="text-blue-300/80 dark:text-blue-500/50">✦</span>
              <span>{isHi ? 'जीवन हॉस्पिटल' : 'JEEVAN HOSPITAL'}</span>
              <span className="text-blue-300/80 dark:text-blue-500/50">✦</span>
              <span>{isHi ? 'जीवन हॉस्पिटल' : 'JEEVAN HOSPITAL'}</span>
              <span className="text-blue-300/80 dark:text-blue-500/50">✦</span>
              <span>{isHi ? 'जीवन हॉस्पिटल' : 'JEEVAN HOSPITAL'}</span>
              <span className="text-blue-300/80 dark:text-blue-500/50">✦</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
