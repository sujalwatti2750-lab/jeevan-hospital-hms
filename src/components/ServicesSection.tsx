'use client'

import {
  HospitalBuildingIcon,
  TestTubeIcon,
  ActivityIcon,
  SyringeIcon
} from '@/components/icons/MedicalIcons'

const services = [
  {
    icon: <SyringeIcon size={32} />,
    name: 'Sonography (Ultrasound)',
    code: 'SONOGRAPHY',
    price: '₹500',
    tag: 'PC-PNDT Form F Gate',
    requiresFormF: true,
    featured: true,
  },
  {
    icon: <ActivityIcon size={32} />,
    name: 'X-Ray Imaging',
    code: 'X_RAY',
    price: '₹200',
    tag: 'Instant Imaging',
    requiresFormF: false,
  },
  {
    icon: <ActivityIcon size={32} />,
    name: 'ECG (12-Lead)',
    code: 'ECG',
    price: '₹300',
    tag: 'Rapid Cardiac',
    requiresFormF: false,
  },
  {
    icon: <TestTubeIcon size={32} />,
    name: 'Pathology Lab',
    code: 'PATHOLOGY',
    price: '₹400+',
    tag: 'Accurate Reports',
    requiresFormF: false,
  },
]

export default function ServicesSection() {
  return (
    <section id="services" className="relative py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-teal-600 font-black text-xs uppercase tracking-widest">Diagnostics</span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
            In-House Diagnostic Lab
          </h2>
          <p className="mt-4 text-slate-500 max-w-2xl mx-auto text-sm">
            Equipped with modern imaging and testing facilities for rapid, precise diagnosis.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {services.map((svc) =>
            svc.featured ? (
              <div
                key={svc.code}
                className="relative overflow-hidden rounded-3xl p-8 sm:col-span-2 lg:col-span-2 lg:row-span-2 min-h-[22rem] bg-gradient-to-br from-teal-600 via-teal-700 to-sky-800 text-white shadow-2xl shadow-teal-600/25 group flex flex-col"
              >
                <div
                  className="absolute inset-0 opacity-30 pointer-events-none"
                  aria-hidden="true"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 80% 20%, rgba(255,255,255,0.25) 0%, transparent 45%), radial-gradient(circle at 20% 90%, rgba(56,189,248,0.35) 0%, transparent 50%)',
                  }}
                />
                <div className="relative flex items-start justify-between mb-auto">
                  <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform">
                    {svc.icon}
                  </div>
                  <span className="text-[10px] font-black text-white/70 uppercase tracking-widest bg-white/10 border border-white/20 px-3 py-1 rounded-full">
                    {svc.code}
                  </span>
                </div>
                <h3 className="relative text-3xl font-black mt-8">Sonography</h3>
                <p className="relative text-white/80 text-sm font-medium mt-2 max-w-md">
                  {svc.tag} — PC-PNDT certified. Ultrasound scans with Form F compliance gate and instant report publishing.
                </p>
                <div className="relative flex flex-wrap items-center justify-between gap-3 mt-8 pt-5 border-t border-white/20">
                  <div>
                    <span className="text-3xl font-black">₹500</span>
                    <span className="text-white/70 text-xs font-bold ml-2">per scan</span>
                  </div>
                  <a
                    href="/lab"
                    className="text-xs font-black px-5 py-2.5 rounded-full bg-white text-teal-800 hover:bg-teal-50 transition shadow-lg"
                  >
                    View Lab Portal →
                  </a>
                </div>
              </div>
            ) : (
              <div
                key={svc.code}
                className={`glass-card rounded-3xl p-6 hover:-translate-y-1 hover:shadow-xl hover:shadow-teal-500/10 transition-all duration-300 group flex flex-col ${
                  svc.code === 'PATHOLOGY' ? 'sm:col-span-2' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white flex items-center justify-center shadow-lg shadow-teal-500/25 group-hover:scale-105 transition-transform">
                    {svc.icon}
                  </div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white/80 border border-slate-100 px-2.5 py-1 rounded-full">
                    {svc.code}
                  </span>
                </div>

                <h3 className="text-base font-black text-slate-900 mb-1">{svc.name}</h3>
                <p className="text-xs text-slate-500 font-medium mb-5">{svc.tag}</p>

                <div className="mt-auto flex items-center justify-between border-t border-slate-200/60 pt-4">
                  <span className="text-gradient font-black text-lg">{svc.price}</span>
                  {svc.requiresFormF && (
                    <span className="bg-red-50 text-red-600 text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wider">
                      Form F Required
                    </span>
                  )}
                </div>
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  )
}
