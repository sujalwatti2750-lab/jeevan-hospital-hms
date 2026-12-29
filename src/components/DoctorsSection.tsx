'use client'

import { PhoneCallIcon } from '@/components/icons/MedicalIcons'

const doctors = [
  {
    name: 'Dr. O.P. Nag',
    role: 'Consultant Physician',
    qualifications: 'MD Internal Medicine',
    initial: 'ON',
    color: 'from-slate-700 to-slate-900',
  },
  {
    name: 'Dr. Suman Nag',
    role: 'Consultant Cardiologist & Diabetologist',
    qualifications: 'MD, FACC',
    initial: 'SN',
    color: 'from-teal-700 to-slate-900',
  },
]

export default function DoctorsSection() {
  return (
    <section id="doctors" className="bg-white py-20 border-b border-slate-200">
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {doctors.map((doc) => (
            <div
              key={doc.name}
              className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col"
            >
              <div className="relative bg-slate-950 h-56 flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-teal-900/30 via-slate-950 to-slate-950" />
                <div
                  className={`relative w-28 h-28 rounded-full bg-gradient-to-br ${doc.color} flex items-center justify-center text-3xl font-black text-white shadow-2xl ring-4 ring-white/10 group-hover:scale-105 transition duration-300`}
                >
                  {doc.initial}
                </div>
                <div className="absolute top-4 right-4 bg-teal-600/90 backdrop-blur-md text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                  Senior Consultant
                </div>
              </div>

              <div className="p-8 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-black text-slate-900 mb-1">{doc.name}</h3>
                  <p className="text-teal-600 text-sm font-bold mb-2">{doc.role}</p>
                  <p className="text-slate-400 text-xs font-semibold">{doc.qualifications}</p>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex items-center gap-3">
                  <a
                    href="#appointment-booking"
                    className="flex-1 text-center bg-slate-900 hover:bg-teal-700 text-white text-xs font-black py-3 rounded-xl transition shadow"
                  >
                    BOOK OPD APPOINTMENT
                  </a>
                  <a
                    href="tel:7974495288"
                    className="p-3 border border-slate-200 hover:border-teal-600 hover:text-teal-600 rounded-xl text-slate-600 transition"
                    aria-label="Call Hospital"
                  >
                    <PhoneCallIcon size={18} />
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
