'use client'

import { useState, useTransition } from 'react'
import { useTranslation } from '@/lib/i18n'
import { submitCallbackRequest } from '@/app/actions/booking'
import { addCallbackToStore } from '@/lib/hms-store'
import { MapPinIcon, PhoneCallIcon, Clock24Icon } from '@/components/icons/MedicalIcons'

export default function CallbackRequest() {
  const { language } = useTranslation()
  const isHi = language === 'hi'
  const [isPending, startTransition] = useTransition()
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  const directionsUrl =
    'https://www.google.com/maps/search/?api=1&query=JM49%2BF36+Kondagaon+Chhattisgarh+494226'

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus('idle')
    setError(null)

    const data = new FormData(e.currentTarget)
    const name = String(data.get('name') || 'Visitor')
    const phone = String(data.get('phone') || '')
    const reason = String(data.get('message') || data.get('reason') || 'Callback enquiry')

    startTransition(async () => {
      const res = await submitCallbackRequest(data)
      if (res.ok) {
        addCallbackToStore({ name, phone, reason })
        setStatus('success')
      } else {
        setStatus('error')
        setError(res.error ?? (isHi ? 'कुछ गलत हो गया' : 'Something went wrong'))
      }
    })
  }

  return (
    <section id="address" className="py-6 sm:py-7 bg-white dark:bg-[#060b18] scroll-mt-20 transition-colors">
      <div id="callback-request" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="bg-white dark:bg-[#0f1932] rounded-[2rem] border border-slate-200/80 dark:border-slate-700/70 shadow-xl shadow-blue-900/5 dark:shadow-black/40 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel: Cobalt Mesh Hospital Info */}
          <div className="lg:col-span-5 card-mesh-cobalt text-white p-7 sm:p-9 flex flex-col justify-between gap-7">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 bg-white/15 border border-white/25 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                {isHi ? '24×7 आपातकालीन · कोण्डागांव' : '24×7 Emergency · Kondagaon'}
              </span>
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {isHi ? 'जीवन हॉस्पिटल' : 'Jeevan Hospital'}
                </h2>
                <p className="text-xs sm:text-sm text-white/85 mt-2 leading-relaxed flex items-start gap-2">
                  <MapPinIcon size={16} className="shrink-0 mt-0.5 text-blue-200" />
                  <span>
                    {isHi
                      ? 'मेन रोड कोण्डागांव, रायपुर नाका के पास, छत्तीसगढ़ 494226'
                      : 'Main Road Kondagaon, Near Raipur Naka, Chhattisgarh 494226'}
                  </span>
                </p>
              </div>
            </div>

            <div className="space-y-4 border-t border-white/20 pt-5 text-sm">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <PhoneCallIcon size={16} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                    {isHi ? 'हेल्पलाइन' : 'Helpline'}
                  </p>
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 font-bold mt-0.5">
                    <a href="tel:7974503182" className="hover:underline">
                      797450 3182
                    </a>
                    <a href="tel:9509643085" className="hover:underline">
                      950964 3085
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Clock24Icon size={16} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                    {isHi ? 'समय' : 'Timings'}
                  </p>
                  <p className="text-xs font-semibold mt-0.5">
                    {isHi ? 'ओपीडी: सुबह 9:00 – दोपहर 2:00 एवं 3:00 – रात 8:00' : 'OPD: 9:00 AM – 2:00 PM & 3:00 PM – 8:00 PM'}
                  </p>
                  <p className="text-xs text-blue-100">
                    {isHi ? 'आपातकालीन: 24 घंटे खुला' : 'Emergency: Open 24 Hours'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center bg-white hover:bg-blue-50 text-blue-700 px-5 py-2.5 rounded-full text-xs font-bold shadow transition"
              >
                {isHi ? 'गूगल मैप्स पर खोलें →' : 'Open in Google Maps →'}
              </a>
              <a
                href="tel:7974503182"
                className="inline-flex items-center justify-center bg-white/15 hover:bg-white/25 border border-white/30 text-white px-5 py-2.5 rounded-full text-xs font-bold transition"
              >
                {isHi ? 'रिसेप्शन पर कॉल करें' : 'Call Reception'}
              </a>
            </div>
          </div>

          {/* Right Panel: Clean Callback Form */}
          <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-center">
            {status === 'success' ? (
              <div className="py-8 text-center flex flex-col items-center justify-center">
                <div className="w-14 h-14 bg-blue-50 dark:bg-blue-500/20 rounded-full flex items-center justify-center mb-4 text-blue-600 dark:text-blue-400">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="w-7 h-7"
                  >
                    <path d="M20 6L9 17L4 12" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {isHi ? 'अनुरोध दर्ज हो गया' : 'Request Logged'}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mt-1">
                  {isHi
                    ? 'धन्यवाद! हमारी रिसेप्शन टीम जल्द ही आपको कॉल करेगी।'
                    : 'Thank you! Our reception team will call you back shortly.'}
                </p>
                <button
                  onClick={() => setStatus('idle')}
                  className="mt-5 text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-widest hover:underline cursor-pointer"
                >
                  {isHi ? 'एक और अनुरोध भेजें' : 'Submit Another Request'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-[11px] font-bold uppercase tracking-[0.2em]">
                    <span className="w-5 h-px bg-blue-600 dark:bg-blue-400" />
                    <span>{isHi ? 'सहायता एवं संपर्क' : 'Help & Support'}</span>
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {isHi ? 'कॉल बैक का अनुरोध करें' : 'Request Callback'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    {isHi
                      ? 'अपना विवरण भरें और हमारी रिसेप्शन टीम आपको वापस कॉल करेगी।'
                      : 'Leave your details and our reception team will call you back.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                      {isHi ? 'पूरा नाम' : 'Full Name'}
                    </label>
                    <input
                      name="name"
                      required
                      placeholder={isHi ? 'अपना पूरा नाम दर्ज करें' : 'Enter your full name'}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm bg-slate-50 dark:bg-slate-800/80 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                      {isHi ? 'मोबाइल नंबर' : 'Mobile Number'}
                    </label>
                    <input
                      name="phone"
                      type="tel"
                      required
                      placeholder={isHi ? '10 अंकों का मोबाइल नंबर' : '10-digit mobile number'}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm bg-slate-50 dark:bg-slate-800/80 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                    {isHi ? 'संदेश (वैकल्पिक)' : 'Message (Optional)'}
                  </label>
                  <textarea
                    name="message"
                    rows={3}
                    placeholder={
                      isHi ? 'संक्षेप में बताएं हम कैसे सहायता कर सकते हैं' : 'Briefly describe how we can help'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm bg-slate-50 dark:bg-slate-800/80 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition text-slate-800 dark:text-slate-100 placeholder:text-slate-400 resize-none"
                  />
                </div>

                {status === 'error' && error && (
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={isPending}
                  className="btn-gradient w-full sm:w-auto px-8 py-3 rounded-full text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/20 transition disabled:opacity-60 cursor-pointer"
                >
                  {isPending
                    ? isHi
                      ? 'भेज रहे हैं...'
                      : 'Sending...'
                    : isHi
                    ? 'कॉल बैक का अनुरोध करें'
                    : 'Request Callback'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
