'use client'

import { Suspense } from 'react'
import ConsultationForm from '@/components/ConsultationForm'
import { PhoneCallIcon } from '@/components/icons/MedicalIcons'
import { useTranslation } from '@/lib/i18n'

export default function AppointmentSection() {
  const { language } = useTranslation()
  const isHi = language === 'hi'

  const steps = isHi
    ? [
        {
          num: '01',
          title: 'फॉर्म भरें',
          desc: 'अपनी बीमारी, पसंदीदा डॉक्टर और आने की तारीख चुनें।',
        },
        {
          num: '02',
          title: 'ओपीडी टोकन प्राप्त करें',
          desc: 'लाइव हॉस्पिटल कतार से जुड़ा तुरंत टोकन नंबर पाएं।',
        },
        {
          num: '03',
          title: 'जीवन हॉस्पिटल पधारें',
          desc: 'दोबारा पंजीकरण के बिना सीधे कोण्डागांव परिसर आएं।',
        },
      ]
    : [
        {
          num: '01',
          title: 'Fill the Form',
          desc: 'Choose your treatment, preferred doctor, and visit date.',
        },
        {
          num: '02',
          title: 'Get Your OPD Token',
          desc: 'Receive an instant token synced with the live hospital queue.',
        },
        {
          num: '03',
          title: 'Visit Jeevan Hospital',
          desc: 'Arrive at Kondagaon campus with no repeat registration.',
        },
      ]

  return (
    <section id="appointment-booking" className="py-5 sm:py-6 bg-white dark:bg-[#060b18] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F4F7FC] dark:bg-[#0d152a] rounded-[2rem] p-5 sm:p-8 lg:p-10 border border-slate-200/60 dark:border-slate-800/80 transition-colors">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Steps + Hotline Card */}
            <div className="lg:col-span-6 space-y-8">
              <div>
                <div className="flex items-center gap-2.5 text-blue-600 dark:text-blue-400 text-[11px] font-bold uppercase tracking-[0.2em]">
                  <span className="w-6 h-px bg-blue-600 dark:bg-blue-400" />
                  <span>{isHi ? 'ऑनलाइन बुकिंग' : 'Book Online'}</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-2 leading-tight">
                  {isHi ? (
                    <>
                      मिनटों में अपना <br className="hidden sm:block" />
                      अपॉइंटमेंट बुक करें
                    </>
                  ) : (
                    <>
                      Schedule Your <br className="hidden sm:block" />
                      Appointment in Minutes
                    </>
                  )}
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-3 max-w-md leading-relaxed">
                  {isHi
                    ? 'अपने विशेषज्ञ डॉक्टर, पसंदीदा तारीख और कारण चुनें — आपका ओपीडी टोकन तुरंत कन्फर्म हो जाता है।'
                    : 'Choose your specialist, preferred date, and reason for visit — your OPD token is confirmed immediately.'}
                </p>
              </div>

              {/* 01 / 02 / 03 Numbered Steps */}
              <div className="space-y-4">
                {steps.map((s) => (
                  <div key={s.num} className="flex items-start gap-4">
                    <span className="w-9 h-9 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center justify-center shrink-0 shadow-md shadow-blue-500/25">
                      {s.num}
                    </span>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{s.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Emergency Hotline Banner */}
              <div className="hotline-mesh rounded-2xl p-6 text-white shadow-xl shadow-blue-900/10 dark:shadow-black/35 dark:border dark:border-white/10 max-w-md">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/85">
                  {isHi ? 'आपातकालीन एवं ओपीडी हेल्पलाइन' : 'Emergency & OPD Hotline'}
                </p>
                <div className="flex items-center justify-between gap-4 mt-2">
                  <div>
                    <a
                      href="tel:7974503182"
                      className="text-2xl sm:text-3xl font-black tracking-tight hover:underline block"
                    >
                      797450 3182
                    </a>
                    <p className="text-xs text-white/90 font-medium mt-0.5">
                      {isHi
                        ? 'अन्य नंबर: 950964 3085 · 24 घंटे, सातों दिन उपलब्ध'
                        : 'Also: 950964 3085 · Available 24 Hours, 7 Days a Week'}
                    </p>
                  </div>
                  <a
                    href="tel:7974503182"
                    className="w-11 h-11 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md flex items-center justify-center shrink-0 transition"
                    aria-label={isHi ? 'आपातकालीन हेल्पलाइन पर कॉल करें' : 'Call Emergency Hotline'}
                  >
                    <PhoneCallIcon size={20} className="text-white" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Elevated Form Card */}
            <div className="lg:col-span-6">
              <div className="bg-white dark:bg-[#111c36] rounded-3xl p-6 sm:p-8 shadow-2xl shadow-blue-900/5 dark:shadow-black/35 border border-slate-200/70 dark:border-slate-700/70">
                <div className="mb-6">
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {isHi ? 'अपॉइंटमेंट बुक करें' : 'Book Appointment'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {isHi
                      ? 'डॉ. ओ.पी. नाग एवं डॉ. सुमन नाग के लिए तुरंत ओपीडी टोकन'
                      : 'Instant OPD token for Dr. O.P. Nag & Dr. Suman Nag'}
                  </p>
                </div>
                <Suspense
                  fallback={
                    <div className="space-y-4 animate-pulse">
                      <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-xl w-full" />
                      <div className="grid grid-cols-2 gap-4">
                        <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-xl" />
                        <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-xl" />
                      </div>
                      <div className="h-24 bg-slate-100 dark:bg-slate-800 rounded-xl w-full" />
                    </div>
                  }
                >
                  <ConsultationForm />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
