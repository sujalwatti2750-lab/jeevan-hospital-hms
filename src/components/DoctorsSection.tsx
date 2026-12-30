'use client'

import { useEffect, useState } from 'react'
import { PhoneCallIcon } from '@/components/icons/MedicalIcons'
import { getRegistry, type RegistryEntry } from '@/lib/registry'

function initialsOf(name: string): string {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}

export default function DoctorsSection() {
  const [doctors, setDoctors] = useState<RegistryEntry[]>([])

  useEffect(() => {
    const registry = getRegistry()
    const doctorsList = registry.filter(e => e.role === 'doctor' && e.verified)
    setDoctors(doctorsList)
  }, [])

  const doctorsList = doctors.length > 0 ? doctors : [
    { id: 'DOC-001', role: 'doctor' as const, name: 'Dr. O.P. Nag', photo: '', verified: true, meta: 'General Medicine', createdAt: '2026-01-01', password: '1111', phone: '9876543211', email: 'op.nag@jhospital.com', isPresent: true, callToken: 'CALL-002', createdBy: 'system', updatedAt: '2026-01-01' },
    { id: 'DOC-002', role: 'doctor' as const, name: 'Dr. Suman Nag', photo: '', verified: true, meta: 'Cardiology', createdAt: '2026-01-01', password: '1111', phone: '9876543210', email: 'suman.nag@jhospital.com', isPresent: true, callToken: 'CALL-001', createdBy: 'system', updatedAt: '2026-01-01' },
  ]

  return (
    <section id="doctors" className="bg-slate-50 py-20 border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-teal-600 font-black text-xs uppercase tracking-widest">Expert Care</span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
            Team of Doctors & Surgeons
          </h2>
          <p className="text-slate-500 text-sm mt-3">
            Dedicated specialists with extensive clinical experience committed to your health and recovery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {doctorsList.map((doc) => (
            <div
              key={doc.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group flex"
            >
              <div className="relative bg-slate-900 h-56 flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-teal-900/30 via-slate-950 to-slate-950" />
                <div className="relative w-20 h-20 rounded-full overflow-hidden border-4 border-white shadow-2xl ring-4 ring-white/10 group-hover:scale-105 transition duration-300">
                  {doc.photo ? (
                    <img src={doc.photo} alt={doc.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex items-center justify-center w-full h-full bg-gradient-to-br from-teal-700 to-slate-900 text-2xl font-bold text-white">
                      {initialsOf(doc.name)}
                    </div>
                  )}
                </div>
                <div className="absolute top-4 right-4 bg-teal-600/90 backdrop-blur-md text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Senior
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-black text-slate-900 mb-1">{doc.name}</h3>
                  <p className="text-teal-600 text-sm font-bold mb-1">{doc.meta}</p>
                  <p className="text-slate-400 text-xs font-semibold">MD, FACC</p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2">
                  <a
                    href="#appointment-booking"
                    className="flex-1 text-center bg-slate-900 hover:bg-teal-700 text-white text-xs font-black py-2.5 rounded-lg transition"
                  >
                    BOOK OPD
                  </a>
                  <a
                    href="tel:7974495288"
                    className="p-2.5 border border-slate-200 hover:border-teal-600 hover:text-teal-600 rounded-lg text-slate-600 transition"
                    aria-label="Call Hospital"
                  >
                    <PhoneCallIcon size={16} />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}