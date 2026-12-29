'use client'

import { useState } from 'react'
import StaffShell, { EmptyState, StatCard } from '@/components/StaffShell'
import { UserCheckIcon, PillIcon } from '@/components/icons/MedicalIcons'

export default function DoctorPanel() {
  const [tab, setTab] = useState('queue')

  const tabs = [
    { id: 'queue', label: 'My Queue' },
    { id: 'consultation', label: 'Consultation Workspace' },
    { id: 'prescription', label: 'Prescription Builder' },
    { id: 'orders', label: 'Diagnostic Orders' },
  ]

  return (
    <StaffShell
      role="doctor"
      roleLabel="Doctor EMR"
      title="Doctor Dashboard"
      subtitle="View your patient queue, record EMR notes, prescribe and order diagnostics."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === 'queue' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="In My Queue" value="6" accent="teal" />
            <StatCard label="Seen Today" value="14" />
            <StatCard label="Follow-ups Due" value="2" accent="blue" />
            <StatCard label="Open Orders" value="3" />
          </div>
          <EmptyState
            icon={<UserCheckIcon className="w-8 h-8 text-teal-600" />}
            title="Patient queue is live"
            hint="Your checked-in patients appear here in token order. Click a patient to open the consultation workspace."
          />
        </div>
      )}

      {tab === 'consultation' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h3 className="font-bold text-slate-900 mb-3">Vitals</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                {[
                  { label: 'BP', value: '120/80' },
                  { label: 'Pulse', value: '72 bpm' },
                  { label: 'Temp', value: '98.6°F' },
                  { label: 'SpO2', value: '98%' },
                ].map((v) => (
                  <div key={v.label} className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <p className="text-xs text-slate-500">{v.label}</p>
                    <p className="font-bold text-slate-900">{v.value}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div>
                <h3 className="font-bold text-slate-900 mb-2">Chief Complaint</h3>
                <textarea
                  rows={3}
                  placeholder="Symptoms and history…"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none resize-none"
                />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 mb-2">Diagnosis</h3>
                <input
                  type="text"
                  placeholder="Primary diagnosis / ICD"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
              <h3 className="font-bold text-slate-900 mb-3 text-sm">Patient</h3>
              <p className="text-lg font-bold text-slate-900">A. Sharma</p>
              <p className="text-sm text-slate-500">42 · Male · Cardiology</p>
              <div className="mt-4">
                <p className="text-xs font-bold text-slate-500 uppercase mb-1">Follow-up</p>
                <input
                  type="date"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
            <button className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl">
              Save EMR Notes
            </button>
          </div>
        </div>
      )}

      {tab === 'prescription' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <h3 className="font-bold text-slate-900 mb-4">Add Medicine</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Medicine name"
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                placeholder="Dosage (e.g., 500mg)"
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
              <select className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white">
                <option>Frequency</option>
                <option>OD (once daily)</option>
                <option>BID (twice daily)</option>
                <option>TID (thrice daily)</option>
                <option>SOS (as needed)</option>
              </select>
            </div>
            <button className="mt-4 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold px-4 py-2.5 rounded-lg">
              + Add Item
            </button>
          </div>
          <EmptyState
            icon={<PillIcon className="w-8 h-8 text-teal-600" />}
            title="Prescription items"
            hint="Items added above will appear here with duration and instructions before being sent to pharmacy."
          />
        </div>
      )}

      {tab === 'orders' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { name: 'Sonography (Ultrasound)', tag: 'Form F gate', price: '₹500' },
            { name: 'X-Ray', tag: 'Chest / Bones', price: '₹200' },
            { name: 'ECG', tag: 'Cardiac', price: '₹300' },
            { name: 'Pathology', tag: 'Blood / Lab', price: '₹400+' },
          ].map((s) => (
            <button
              key={s.name}
              className="bg-white border border-slate-200 rounded-2xl p-5 text-left hover:border-teal-400 hover:shadow-md transition"
            >
              <p className="font-bold text-slate-900">{s.name}</p>
              <p className="text-xs text-slate-500 mt-1">{s.tag}</p>
              <p className="text-teal-600 font-bold mt-3">{s.price}</p>
            </button>
          ))}
        </div>
      )}
    </StaffShell>
  )
}
