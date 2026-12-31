'use client'

import { useMemo, useState } from 'react'
import { StatCard } from '@/components/StaffShell'
import { CheckCircleIcon, PlusIcon } from '@/components/icons/MedicalIcons'
import {
  useHmsState,
  addAdmissionInStore,
  updateAdmissionStatusInStore,
  type HmsAdmission,
} from '@/lib/hms-store'

type AdmStatus = HmsAdmission['status']

const STATUS_META: Record<AdmStatus, { label: string; cls: string }> = {
  admitted: { label: 'Admitted', cls: 'bg-teal-100 text-teal-800' },
  stable: { label: 'Stable', cls: 'bg-emerald-100 text-emerald-800' },
  critical: { label: 'Critical', cls: 'bg-red-100 text-red-800' },
  discharged: { label: 'Discharged', cls: 'bg-slate-200 text-slate-700' },
}

interface AdmissionsPanelProps {
  actor: 'doctor' | 'reception' | 'admin'
  defaultDoctor?: string
  prefill?: {
    name?: string
    age?: number | string
    gender?: string
    dept?: string
  } | null
}

export default function AdmissionsPanel({
  actor,
  defaultDoctor = 'Dr. O.P. Nag',
  prefill,
}: AdmissionsPanelProps) {
  const hms = useHmsState()
  const [showForm, setShowForm] = useState(true)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const [form, setForm] = useState({
    name: prefill?.name || '',
    age: prefill?.age ? String(prefill.age) : '',
    gender: prefill?.gender || 'Male',
    dept: prefill?.dept || 'General Medicine',
    doctor: defaultDoctor,
    bed: '',
    status: 'admitted' as AdmStatus,
  })

  const stats = useMemo(() => {
    const active = hms.admissions.filter((a) => a.status !== 'discharged')
    return {
      active: active.length,
      stable: active.filter((a) => a.status === 'stable').length,
      critical: active.filter((a) => a.status === 'critical').length,
      discharged: hms.admissions.filter((a) => a.status === 'discharged').length,
    }
  }, [hms.admissions])

  const applyPrefill = () => {
    if (!prefill) return
    setForm((prev) => ({
      ...prev,
      name: prefill.name || prev.name,
      age: prefill.age ? String(prefill.age) : prev.age,
      gender: prefill.gender || prev.gender,
      dept: prefill.dept || prev.dept,
      doctor: defaultDoctor,
    }))
    setShowForm(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setSuccessMsg(null)
    if (!form.name.trim() || !form.bed.trim()) {
      setErrorMsg('Please enter both patient name and bed / room number.')
      return
    }
    addAdmissionInStore({
      name: form.name,
      age: Number(form.age) || 30,
      gender: form.gender,
      dept: form.dept,
      doctor: form.doctor,
      bed: form.bed,
      status: form.status,
      actor,
    })
    setSuccessMsg(`Admitted ${form.name.trim()} to ${form.bed.trim()} under ${form.doctor}. Synced across Doctor, Reception & Admin portals.`)
    setForm({
      name: '',
      age: '',
      gender: 'Male',
      dept: 'General Medicine',
      doctor: defaultDoctor,
      bed: '',
      status: 'admitted',
    })
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Active IPD" value={stats.active} accent="teal" />
        <StatCard label="Stable" value={stats.stable} accent="blue" />
        <StatCard label="Critical" value={stats.critical} accent="red" />
        <StatCard label="Discharged" value={stats.discharged} />
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-bold text-emerald-900">
            <CheckCircleIcon size={18} className="text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Admit Patient Form Card */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900">Admit Patient (IPD)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Admitted patients sync live across Doctor, Reception &amp; Admin portals.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {prefill?.name && (
              <button
                type="button"
                onClick={applyPrefill}
                className="text-xs font-bold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 px-3 py-2 rounded-xl transition cursor-pointer"
              >
                Use Active Patient ({prefill.name})
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <PlusIcon size={14} /> {showForm ? 'Hide Form' : 'Admit Patient'}
            </button>
          </div>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
                Patient Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Full name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
                Age
              </label>
              <input
                type="number"
                min="0"
                max="120"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                placeholder="Age (yrs)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
                Gender
              </label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
                Bed / Room No. *
              </label>
              <input
                type="text"
                value={form.bed}
                onChange={(e) => setForm({ ...form, bed: e.target.value })}
                placeholder="e.g. Ward-A / Bed 4"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
                Department
              </label>
              <select
                value={form.dept}
                onChange={(e) => setForm({ ...form, dept: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="General Medicine">General Medicine</option>
                <option value="Gynaecology">Gynaecology</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
                Attending Doctor
              </label>
              <select
                value={form.doctor}
                onChange={(e) => setForm({ ...form, doctor: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="Dr. O.P. Nag">Dr. O.P. Nag</option>
                <option value="Dr. Suman Nag">Dr. Suman Nag</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as AdmStatus })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="admitted">Admitted</option>
                <option value="stable">Stable</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm py-2.5 rounded-xl transition cursor-pointer"
              >
                Confirm Admission
              </button>
            </div>

            {errorMsg && (
              <p className="sm:col-span-2 lg:col-span-4 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2">
                {errorMsg}
              </p>
            )}
          </form>
        )}
      </section>

      {/* Current Admissions List */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900">In-Patient Admissions List</h3>
          <span className="text-xs font-semibold text-slate-500">{hms.admissions.length} total</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-4 py-3">IPD ID</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Bed / Dept</th>
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Admitted</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hms.admissions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                    No in-patient admissions recorded yet.
                  </td>
                </tr>
              ) : (
                hms.admissions.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">{a.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{a.name}</p>
                      <p className="text-xs text-slate-500">{a.age} yrs · {a.gender}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{a.bed}</p>
                      <p className="text-xs text-slate-500">{a.dept}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700 font-medium">{a.doctor}</td>
                    <td className="px-4 py-3 text-slate-600 text-xs">{a.admittedOn}</td>
                    <td className="px-4 py-3">
                      <select
                        value={a.status}
                        onChange={(e) => updateAdmissionStatusInStore(a.id, e.target.value as AdmStatus, actor)}
                        className={`text-xs font-bold px-2.5 py-1 rounded-full border-0 outline-none cursor-pointer ${STATUS_META[a.status].cls}`}
                      >
                        <option value="admitted">Admitted</option>
                        <option value="stable">Stable</option>
                        <option value="critical">Critical</option>
                        <option value="discharged">Discharged</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
