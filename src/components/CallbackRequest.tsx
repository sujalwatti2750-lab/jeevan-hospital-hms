'use client'

import { useState } from 'react'
import { useTransition } from 'react'
import { useTranslation } from '@/lib/i18n'
import { submitCallbackRequest } from '@/app/actions/booking'
import { addCallbackToStore } from '@/lib/hms-store'
import { PhoneCallIcon, Clock24Icon, ShieldCheckIcon } from '@/components/icons/MedicalIcons'

export default function CallbackRequest() {
  const { t } = useTranslation()
  const [isPending, startTransition] = useTransition()
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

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
        setError(res.error ?? 'Something went wrong')
      }
    })
  }

  return (
    <section id="callback-request" className="bg-slate-50 py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left copy */}
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-50 border border-red-100 text-red-600 text-[10px] font-black uppercase tracking-widest rounded-full">
                Help & Support
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                {t('callback.title')}
              </h2>
              <p className="text-slate-600 leading-relaxed font-medium">
                Our clinical support team is available to help you with scheduling, diagnostic queries, and medical guidance.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 shrink-0 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center text-teal-600">
                  <Clock24Icon size={24} />
                </div>
                <div>
                  <p className="font-black text-slate-900 text-sm">Rapid Response</p>
                  <p className="text-slate-500 text-xs mt-1">Within 2 working hours</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 shrink-0 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center text-teal-600">
                  <ShieldCheckIcon size={24} />
                </div>
                <div>
                  <p className="font-black text-slate-900 text-sm">Secure Data</p>
                  <p className="text-slate-500 text-xs mt-1">Patient privacy prioritized</p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-900 rounded-3xl text-white flex items-center justify-between shadow-xl">
              <div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Immediate Assistance</p>
                <p className="text-xl font-black mt-1">797449 5288</p>
              </div>
              <a href="tel:7974495288" className="w-12 h-12 bg-teal-600 rounded-full flex items-center justify-center hover:bg-teal-500 transition">
                <PhoneCallIcon size={20} />
              </a>
            </div>
          </div>

          {/* Right form */}
          <div className="relative">
            <div className="absolute -inset-4 bg-teal-500/5 rounded-[2rem] blur-3xl -z-10" />
            {status === 'success' ? (
              <div className="bg-white border border-teal-100 rounded-3xl p-10 text-center shadow-xl">
                <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-6 text-teal-600">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-10 h-10">
                    <path d="M20 6L9 17L4 12" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-2">Request Logged</h3>
                <p className="text-slate-500 font-medium">{t('callback.success')}</p>
                <button
                  onClick={() => setStatus('idle')}
                  className="mt-8 text-teal-700 font-black text-sm uppercase tracking-widest hover:underline"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-10 space-y-6 shadow-[0_20px_50px_rgba(0,0,0,0.05)]"
              >
                <div className="text-center pb-2">
                  <h3 className="text-xl font-black text-slate-900 italic font-serif">Callback Request</h3>
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-1">Clinical Support Team</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      minLength={2}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition font-medium text-slate-800"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      pattern="[6-9]\d{9}"
                      title="10-digit Indian mobile number"
                      placeholder="10-digit number"
                      className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition font-medium text-slate-800"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">
                      Message (optional)
                    </label>
                    <textarea
                      name="message"
                      rows={3}
                      maxLength={500}
                      placeholder="Briefly describe how we can help"
                      className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition font-medium text-slate-800 resize-none"
                    />
                  </div>
                </div>

                {error && (
                  <p className="text-xs text-red-600 font-bold bg-red-50 border border-red-100 rounded-lg p-3">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full bg-slate-900 hover:bg-red-600 disabled:opacity-40 text-white font-black text-sm py-4 rounded-xl transition-all shadow-lg active:scale-[0.98] uppercase tracking-widest"
                >
                  {isPending ? 'Processing…' : t('callback.submitCallback')}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
