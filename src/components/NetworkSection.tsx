'use client'

import {
  HospitalBuildingIcon,
  MicroscopeIcon,
  HeartPulseIcon,
  StethoscopeIcon,
} from '@/components/icons/MedicalIcons'

export default function NetworkSection() {
  const centers = [
    { title: 'Kondagaon Facility', location: 'Bazar Para', badge: 'HQ', icon: <HospitalBuildingIcon size={24} className="text-teal-400" /> },
    { title: 'Advanced Diagnostics', location: 'In-House Imaging', badge: 'Lab', icon: <MicroscopeIcon size={24} className="text-teal-400" /> },
    { title: 'Critical Care', location: '24/7 Emergency', badge: 'Ward', icon: <HeartPulseIcon size={24} className="text-teal-400" /> },
    { title: 'Out-Patient Services', location: 'Multi-Specialty OPD', badge: 'OPD', icon: <StethoscopeIcon size={24} className="text-teal-400" /> },
  ]

  return (
    <section className="bg-slate-900 py-20 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-teal-400 font-black text-xs uppercase tracking-widest">Our Infrastructure</span>
          <h2 className="text-3xl sm:text-4xl font-black mt-1">Hospital Facilities & Campus</h2>
          <p className="text-slate-400 text-sm mt-3">
            Jeevan Hospital is equipped with modern infrastructure to ensure safe, patient-centric outcomes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {centers.map((c) => (
            <div
              key={c.title}
              className="bg-white/5 border border-white/10 rounded-3xl p-8 hover:bg-white/10 transition group"
            >
              <div className="w-12 h-12 rounded-full bg-teal-500/10 text-teal-400 flex items-center justify-center font-bold text-xl mb-6">
                {c.icon}
              </div>
              <h3 className="text-base font-black text-white">{c.title}</h3>
              <p className="text-slate-400 text-xs mt-1 font-medium">{c.location}</p>

              <div className="mt-6">
                <span className="inline-block bg-white/10 text-[10px] font-black uppercase tracking-widest text-slate-300 px-3 py-1 rounded-full">
                  {c.badge}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
