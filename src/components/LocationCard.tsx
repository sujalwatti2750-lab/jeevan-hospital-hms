'use client'

import { useTranslation } from '@/lib/i18n'
import { MapPinIcon, PhoneCallIcon, Clock24Icon, ShieldCheckIcon } from '@/components/icons/MedicalIcons'

export default function LocationCard() {
  const { t } = useTranslation()
  const directionsUrl = 'https://www.google.com/maps/search/?api=1&query=JM49%2BF36+Kondagaon+Chhattisgarh+494226'

  return (
    <section id="address" className="bg-white py-20 border-t border-slate-200 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-teal-600 font-black text-xs uppercase tracking-widest">Location & Reach</span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
            Hospital Address & Contact
          </h2>
          <p className="text-slate-500 text-sm mt-3">
            Easily accessible location on Main Road Kondagaon, Near Raipur Naka with 24/7 emergency response.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Map / Visual Card */}
          <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-slate-200 bg-slate-900 relative min-h-[380px] flex items-center justify-center p-8">
            <div className="absolute inset-0 opacity-20 pointer-events-none" aria-hidden="true">
              <svg viewBox="0 0 400 400" className="w-full h-full">
                <path d="M0 200 Q 200 100, 400 200 T 800 200" fill="none" stroke="#2dd4bf" strokeWidth="2" />
                <path d="M200 0 Q 300 200, 200 400 T 200 800" fill="none" stroke="#2dd4bf" strokeWidth="2" />
                <circle cx="200" cy="200" r="80" fill="none" stroke="#dc2626" strokeWidth="1" strokeDasharray="4 4" />
              </svg>
            </div>

            <div className="relative text-center space-y-6 max-w-sm">
              <div className="w-16 h-16 bg-teal-600 rounded-2xl flex items-center justify-center mx-auto text-white shadow-2xl">
                <MapPinIcon size={32} />
              </div>
              <div className="space-y-2">
                <h3 className="text-white text-lg font-black">{t('hospital.name')}</h3>
                <p className="text-slate-300 text-xs leading-relaxed font-medium">{t('hospital.address')}</p>
              </div>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white hover:bg-teal-50 text-slate-900 px-6 py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-lg active:scale-95"
              >
                Open in Google Maps
              </a>
            </div>

            <span className="absolute top-4 left-4 bg-red-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow">
              24×7 Emergency
            </span>
          </div>

          {/* Details Card */}
          <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-3xl p-8 sm:p-10 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-black text-slate-900">Jeevan Hospital Campus</h3>
                <p className="text-slate-500 text-xs mt-1">Main Road Kondagaon, Near Raipur Naka, Chhattisgarh 494226</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-teal-700 font-black text-xs uppercase tracking-wider">
                    <PhoneCallIcon size={16} />
                    <span>Helpline</span>
                  </div>
                  <div className="space-y-1">
                    <a href="tel:7974503182" className="text-slate-900 font-bold text-sm hover:text-teal-600 block transition">
                      797450 3182
                    </a>
                    <a href="tel:9509643085" className="text-slate-900 font-bold text-sm hover:text-teal-600 block transition">
                      950964 3085
                    </a>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-teal-700 font-black text-xs uppercase tracking-wider">
                    <Clock24Icon size={16} />
                    <span>Timing</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-slate-900 font-bold text-xs">OPD: 9:00 AM – 2:00 PM &amp; 3:00 PM – 8:00 PM</p>
                    <p className="text-red-600 font-bold text-xs">Emergency: Open 24 Hours</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200 flex flex-wrap gap-3">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-center py-4 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md"
              >
                Get Directions
              </a>
              <a
                href="tel:7974503182"
                className="flex-1 bg-teal-600 hover:bg-teal-700 text-white text-center py-4 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md"
              >
                Call Reception
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
