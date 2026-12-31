'use client'

import { useState, useTransition } from 'react'
import { bookAppointment } from '@/app/actions/booking'
import { addAppointmentToStore } from '@/lib/hms-store'

const departments = [
  { code: 'ASTHMA', label: 'Asthma Care' },
  { code: 'HYPERTENSION', label: 'Hypertension / BP' },
  { code: 'DIABETES', label: 'Diabetes Care' },
  { code: 'CARDIO', label: 'Cardiology (Heart)' },
  { code: 'NEPHRO', label: 'Nephrology (Kidney)' },
  { code: 'EPILEPSY', label: 'Epilepsy / Neurology' },
  { code: 'STROKE', label: 'Stroke Care' },
  { code: 'DERM', label: 'Dermatology (Skin)' },
  { code: 'ORTHO', label: 'Orthopedics (Bone/Joint)' },
  { code: 'GASTRO', label: 'Gastroenterology (GI)' },
  { code: 'MIGRAINE', label: 'Migraine / Headache' },
  { code: 'URINARY', label: 'Urinary Care' },
  { code: 'OBGYN', label: 'Obstetrics & Gynaecology' },
]

const doctors = ['Dr. O.P. Nag', 'Dr. Suman Nag']

export default function ConsultationForm() {
  const [isPending, startTransition] = useTransition()
  const [token, setToken] = useState<number | null>(null)
  const [demo, setDemo] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const today = new Date().toISOString().split('T')[0]

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setToken(null)

    const data = new FormData(e.currentTarget)
    const deptCode = String(data.get('departmentCode') || '')
    const deptLabel = departments.find((d) => d.code === deptCode)?.label || deptCode || 'General OPD'
    const doctorName = String(data.get('doctorName') || 'Dr. O.P. Nag')
    const patientName = String(data.get('patientName') || 'Patient')
    const patientPhone = String(data.get('patientPhone') || '')
    const patientAge = Number(data.get('patientAge') || 30)
    const patientGender = String(data.get('patientGender') || 'Male')
    const date = String(data.get('date') || today)
    const reason = String(data.get('reason') || '')

    startTransition(async () => {
      const res = await bookAppointment(data)
      if (res.ok) {
        const saved = addAppointmentToStore({
          name: patientName,
          age: patientAge,
          gender: patientGender,
          phone: patientPhone,
          dept: deptLabel,
          doctor: doctorName || 'Dr. O.P. Nag',
          date,
          reason,
        })
        setToken(saved.token)
        setDemo(res.appointmentId.startsWith('demo-'))
      } else {
        setError(res.error)
      }
    })
  }

  if (token !== null) {
    return (
      <div className="bg-teal-50 border border-teal-200 rounded-xl p-6 text-center">
        <div className="mx-auto w-14 h-14 bg-teal-600 rounded-full flex items-center justify-center mb-3">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" className="w-7 h-7">
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 className="text-lg font-black text-slate-900">Appointment Requested</h3>
        <p className="text-sm text-slate-600 mt-1">
          Your OPD Token is <span className="font-black text-teal-700 text-xl">#{token}</span>
          {demo && <span className="text-xs text-slate-400 block mt-1">(Demo mode — please confirm at reception)</span>}
        </p>
        <div className="flex flex-col items-center gap-3 mt-6">
          <a href="/queue" className="text-xs font-black text-teal-700 hover:underline">
            View Live Queue →
          </a>
          <button
            onClick={() => setToken(null)}
            className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest transition"
          >
            Request New Appointment
          </button>
        </div>
      </div>
    )
  }

  const inputBase = "w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-slate-50 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition font-medium text-slate-800 placeholder:text-slate-400"
  const labelBase = "block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5"

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className={labelBase}>
          <span className="text-teal-600">Select</span> Department
        </label>
        <select name="departmentCode" required className={inputBase} defaultValue="">
          <option value="" disabled>Select Department</option>
          {departments.map((d) => (
            <option key={d.code} value={d.code}>{d.label}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelBase}>Doctor</label>
          <select name="doctorName" required className={inputBase}>
            <option value="">Any Available</option>
            {doctors.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelBase}>Preferred Date</label>
          <input type="date" name="date" required min={today} defaultValue={today} className={inputBase} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelBase}>Patient Name</label>
          <input type="text" name="patientName" required minLength={2} placeholder="Full Name" className={inputBase} />
        </div>
        <div>
          <label className={labelBase}>Mobile Number</label>
          <input type="tel" name="patientPhone" required pattern="[6-9]\d{9}" title="10-digit Indian mobile number" placeholder="10-digit number" className={inputBase} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelBase}>Age</label>
          <input type="number" name="patientAge" required min={0} max={150} placeholder="Years" className={inputBase} />
        </div>
        <div>
          <label className={labelBase}>Gender</label>
          <select name="patientGender" required className={inputBase} defaultValue="">
            <option value="" disabled>Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
            <option value="not_specified">Prefer not to say</option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelBase}>Reason for Visit <span className="normal-case text-slate-300">(optional)</span></label>
        <input type="text" name="reason" maxLength={500} placeholder="Brief description" className={inputBase} />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 text-xs font-bold">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-lime-600 hover:bg-lime-700 disabled:opacity-40 text-white font-black text-sm py-4 rounded-xl transition-all shadow-lg active:scale-[0.99] flex items-center justify-center gap-2"
      >
        {isPending ? 'Processing…' : 'CONFIRM APPOINTMENT'}
      </button>
      <p className="text-[10px] text-slate-400 text-center font-medium">
        You will receive a unique OPD token number for your visit.
      </p>
    </form>
  )
}
