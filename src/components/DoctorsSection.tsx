'use client'
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { PhoneCallIcon } from '@/components/icons/MedicalIcons'
import { getRegistry, type RegistryEntry } from '@/lib/registry'

const photos: Record<string, string> = {
  'Dr. Suman Nag': '/doctors/doctor-a.png',
  'Dr. O.P. Nag': '/doctors/doctor-b.png',
}

const credentials: Record<string, { deg: string; reg: string }> = {
  'Dr. O.P. Nag': { deg: 'MBBS · MD Medicine', reg: 'CGMC 5284/2014' },
  'Dr. Suman Nag': { deg: 'MBBS · M.S. (Gynaecologist)', reg: 'CGMC 7455/2017' },
}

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

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    const registry = getRegistry()
    const doctorsList = registry.filter(e => e.role === 'doctor' && e.verified)
    setDoctors(doctorsList)
  }, [])

  const doctorsList = doctors.length > 0 ? doctors : [
    { id: 'DOC-001', role: 'doctor' as const, name: 'Dr. O.P. Nag', photo: '', verified: true, meta: 'General Medicine', createdAt: '2026-01-01', password: '1111', phone: '9876543211', email: 'op.nag@jhospital.com', isPresent: true, callToken: 'CALL-002', createdBy: 'system', updatedAt: '2026-01-01' },
    { id: 'DOC-002', role: 'doctor' as const, name: 'Dr. Suman Nag', photo: '', verified: true, meta: 'Gynaecology', createdAt: '2026-01-01', password: '1111', phone: '9876543210', email: 'suman.nag@jhospital.com', isPresent: true, callToken: 'CALL-001', createdBy: 'system', updatedAt: '2026-01-01' },
  ]

  return (
    <section id="doctors" className="relative py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-teal-600 font-black text-xs uppercase tracking-widest">Our Doctors</span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
            Meet the Doctors
          </h2>
          <p className="text-slate-500 text-sm mt-3">
            Our doctors and their departments, available for OPD consultation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {doctorsList.map((doc) => {
            const photo = photos[doc.name]
            const cred = credentials[doc.name]
            return (
              <div
                key={doc.id}
                className="glass-card rounded-3xl overflow-hidden hover:shadow-xl hover:shadow-teal-500/10 hover:-translate-y-1 transition-all duration-300 group flex flex-col sm:flex-row"
              >
                {/* Portrait photo tile */}
                <div className="relative h-64 sm:h-auto sm:w-52 shrink-0 flex items-end justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-teal-400 via-sky-500 to-indigo-500" />
                  <div
                    className="absolute inset-0 opacity-50"
                    style={{ backgroundImage: 'radial-gradient(circle at 50% 20%, rgba(255,255,255,0.5) 0%, transparent 60%)' }}
                  />
                  {photo ? (
                    <Image
                      src={photo}
                      alt={doc.name}
                      fill
                      className="relative z-10 object-contain object-bottom drop-shadow-2xl group-hover:scale-[1.03] transition duration-500"
                    />
                  ) : (
                    <div className="relative z-10 m-4 w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl font-black text-white">
                      {initialsOf(doc.name)}
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col min-w-0">
                  <div>
                    <h3 className="text-xl font-black text-slate-900">{doc.name}</h3>
                    <p className="text-teal-600 text-sm font-bold mt-0.5">{doc.meta}</p>
                    {cred && (
                      <div className="text-slate-500 text-xs font-medium leading-relaxed mt-3">
                        {cred.deg}
                        <br />
                        <span className="text-slate-400">Reg. {cred.reg}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-5 border-t border-slate-200/60 flex items-center gap-2">
                    <a
                      href="#appointment-booking"
                      className="btn-gradient flex-1 text-center text-white text-xs font-black py-2.5 rounded-xl shadow-md shadow-teal-500/20 transition"
                    >
                      BOOK OPD
                    </a>
                    <a
                      href="tel:7974495288"
                      className="p-2.5 border border-slate-200 hover:border-teal-500 hover:text-teal-600 rounded-xl text-slate-600 transition bg-white/60"
                      aria-label="Call Hospital"
                    >
                      <PhoneCallIcon size={16} />
                    </a>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
