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
    <section id="services" className="bg-white py-20">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((svc) => (
            <div
              key={svc.code}
              className="bg-slate-50 rounded-3xl border border-slate-100 p-8 hover:border-teal-300 hover:bg-white hover:shadow-xl transition-all duration-300 group"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="text-teal-600 group-hover:scale-110 transition-transform">
                  {svc.icon}
                </div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded-full">
                  {svc.code}
                </span>
              </div>

              <h3 className="text-base font-black text-slate-900 mb-1">{svc.name}</h3>
              <p className="text-xs text-slate-500 font-medium mb-6">{svc.tag}</p>

              <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                <span className="text-teal-700 font-black text-lg">{svc.price}</span>
                {svc.requiresFormF && (
                  <span className="bg-red-50 text-red-600 text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wider">
                    Form F Required
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
