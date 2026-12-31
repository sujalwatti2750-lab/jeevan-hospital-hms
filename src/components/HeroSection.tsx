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

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-end px-6 sm:px-10 lg:px-14 pt-10 sm:pt-14 pb-8 lg:pb-0">
            {/* Left Column: Editorial Headline + Glass Floating Cards */}
            <div className="lg:col-span-7 pb-4 lg:pb-12 space-y-6">
              <div className="flex items-center gap-3 text-white/90 text-[11px] font-bold uppercase tracking-[0.2em]">
                <span className="w-8 h-px bg-white/70" />
                <span>
                  {isHi
                    ? 'कोण्डागांव, छत्तीसगढ़ · 24×7 सेवा'
                    : 'Kondagaon, Chhattisgarh · 24×7 Care'}
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-white leading-[1.08] tracking-tight">
                {isHi ? (
                  <>
                    आधुनिक स्वास्थ्य सेवा में{' '}
                    <span className="block">आपका विश्वसनीय साथी</span>
                  </>
                ) : (
                  <>
                    Your Trusted Partner in{' '}
                    <span className="block">Modern Healthcare</span>
                  </>
                )}
              </h1>

              <p className="text-white/90 text-sm sm:text-base max-w-xl leading-relaxed font-medium">
                {isHi
                  ? 'जीवन हॉस्पिटल, कोण्डागांव में डॉ. ओ.पी. नाग (एम.डी. मेडिसिन) और डॉ. सुमन नाग (स्त्री रोग विशेषज्ञ) द्वारा ओपीडी, दीर्घकालिक रोग, मातृत्व और इन-हाउस जांच की समर्पित सुविधा।'
                  : 'At Jeevan Hospital, Kondagaon, Dr. O.P. Nag (MD Medicine) and Dr. Suman Nag (Gynaecologist) provide dedicated outpatient, chronic disease, maternity, and in-house diagnostic care.'}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#appointment-booking"
                  className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-7 py-3.5 rounded-full font-bold text-sm shadow-xl shadow-blue-900/30 transition active:scale-95"
                >
                  {isHi ? 'अपॉइंटमेंट बुक करें' : 'Book Appointment'}
                </a>
                <Link
                  href="/queue"
                  className="inline-flex items-center justify-center bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/40 text-white px-6 py-3.5 rounded-full font-bold text-sm transition"
                >
                  {isHi ? 'लाइव ओपीडी कतार →' : 'Live OPD Queue →'}
                </Link>
              </div>

              {/* Frosted Glass Floating Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 max-w-xl">
                <div className="glass-hero-card rounded-2xl p-5 text-white">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                    {isHi ? 'सीधी हेल्पलाइन' : 'Direct Helpline'}
                  </p>
                  <a
                    href="tel:7974503182"
                    className="block text-2xl sm:text-3xl font-black tracking-tight mt-1 hover:underline"
                  >
                    797450 3182
                  </a>
                  <p className="text-xs text-white/85 mt-1.5 leading-snug">
                    {isHi
                      ? 'ओपीडी और 24×7 आपातकालीन सहायता के लिए 950964 3085 पर भी संपर्क करें।'
                      : 'Also reachable on 950964 3085 for OPD & 24×7 Emergency assistance.'}
                  </p>
                </div>

                <div className="glass-hero-card rounded-2xl p-5 text-white flex flex-col justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      <span className="w-8 h-8 rounded-full bg-blue-600 border-2 border-white/80 flex items-center justify-center text-[11px] font-black">
                        {isHi ? 'ओ' : 'ON'}
                      </span>
                      <span className="w-8 h-8 rounded-full bg-rose-500 border-2 border-white/80 flex items-center justify-center text-[11px] font-black">
                        {isHi ? 'सु' : 'SN'}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold bg-white/20 px-2.5 py-0.5 rounded-full">
                      {isHi ? '2 विशेषज्ञ' : '2 Specialists'}
                    </span>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-bold leading-snug">
                      {isHi ? 'डॉ. ओ.पी. नाग एवं डॉ. सुमन नाग' : 'Dr. O.P. Nag & Dr. Suman Nag'}
                    </p>
                    <p className="text-xs text-white/85 mt-0.5">
                      {isHi ? 'एम.डी. मेडिसिन एवं स्त्री रोग ओपीडी' : 'MD Medicine & Gynaecology OPD'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Doctor Portrait + Monochromatic Liquid Glass Nameplate */}
            <div className="lg:col-span-5 relative flex flex-col items-center justify-end min-h-[340px] sm:min-h-[430px] lg:min-h-[540px]">
              <Image
                src="/doctors/doctor-b.png"
                alt={isHi ? 'डॉ. ओ.पी. नाग — एम.डी. मेडिसिन, जीवन हॉस्पिटल' : 'Dr. O.P. Nag — MD Medicine, Jeevan Hospital'}
                fill
                priority
                className="object-contain object-bottom drop-shadow-[0_24px_35px_rgba(15,23,42,0.28)]"
              />

              {/* Bottom-center monochromatic liquid glass nameplate */}
              <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
                <div className="liquid-glass-card px-7 py-2.5 rounded-full text-center">
                  <p className="text-base sm:text-lg font-extrabold leading-tight tracking-tight text-neutral-900 dark:text-white">
                    {isHi ? 'डॉ. ओ.पी. नाग' : 'Dr. O.P. Nag'}
                  </p>
                  <p className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 mt-0.5">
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
