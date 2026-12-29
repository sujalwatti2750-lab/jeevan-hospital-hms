'use client'

import { useState } from 'react'
import StaffShell, { EmptyState, StatCard } from '@/components/StaffShell'
import { ActivityIcon, CheckCircleIcon, MapPinIcon, ReceiptIcon as ReceiptTwoIcon, SpeakerIcon, XMarkIcon } from '@/components/icons/MedicalIcons'

export default function ReceptionPanel() {
  const [tab, setTab] = useState('queue')

  const tabs = [
    { id: 'queue', label: "Today's OPD Queue" },
    { id: 'register', label: 'Walk-in Registration' },
    { id: 'callbacks', label: 'Callback Requests' },
    { id: 'billing', label: 'Invoices & Billing' },
  ]

  return (
    <StaffShell
      role="reception"
      roleLabel="Reception"
      title="Reception Desk"
      subtitle="Manage check-ins, walk-ins, callbacks and daily billing."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === 'queue' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Patients Seen" value="12" accent="teal" />
            <StatCard label="In Queue" value="5" accent="blue" />
            <StatCard label="No-Shows" value="1" accent="red" />
            <StatCard label="Revenue Today" value="₹6,400" />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">OPD Queue Board</h3>
              <div className="flex gap-2">
                <button className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-2 rounded-lg">
                  <CheckCircleIcon className="w-4 h-4 text-teal-400 mr-1" />
                  Check In
                </button>
                <button className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3 py-2 rounded-lg">
                  <SpeakerIcon className="w-4 h-4 text-white mr-1" />
                  Call Next
                </button>
                <button className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold px-3 py-2 rounded-lg">
                  <XMarkIcon className="w-4 h-4 text-red-400 mr-1" />
                  No-Show
                </button>
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {[
                { token: 3, name: 'A. Sharma', dept: 'Cardiology', doctor: 'Dr. Suman Nag', status: 'With Doctor' },
                { token: 5, name: 'R. Verma', dept: 'Diabetes', doctor: 'Dr. O.P. Nag', status: 'Checked In' },
                { token: 7, name: 'K. Singh', dept: 'Cardiology', doctor: 'Dr. Suman Nag', status: 'Checked In' },
                { token: 9, name: 'M. Gupta', dept: 'Asthma', doctor: 'Dr. O.P. Nag', status: 'Waiting' },
              ].map((p) => (
                <div key={p.token} className="px-5 py-4 flex items-center justify-between hover:bg-slate-50">
                  <div className="flex items-center gap-4">
                    <span className="w-10 h-10 bg-slate-900 text-white rounded-lg flex items-center justify-center font-black">
                      {p.token}
                    </span>
                    <div>
                      <p className="font-bold text-sm text-slate-900">{p.name}</p>
                      <p className="text-xs text-slate-500">
                        {p.dept} · {p.doctor}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      p.status === 'With Doctor'
                        ? 'bg-teal-100 text-teal-700'
                        : p.status === 'Checked In'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'register' && (
        <EmptyState
          icon={<ActivityIcon className="w-8 h-8 text-teal-600" />}
          title="Register a walk-in patient"
          hint="Create or link a patient record, assign a department and doctor, and issue an OPD token in one step."
        />
      )}

      {tab === 'callbacks' && (
        <EmptyState
          icon={<MapPinIcon className="w-8 h-8 text-teal-600" />}
          title="No pending callback requests"
          hint="Public callback form submissions will land here with status tracking (pending, contacted, completed)."
        />
      )}

      {tab === 'billing' && (
        <EmptyState
          icon={<ReceiptTwoIcon className="w-8 h-8 text-teal-600" />}
          title="Invoice workspace"
          hint="Create invoices for consultations, diagnostics and pharmacy. Track paid/pending status and print receipts."
        />
      )}
    </StaffShell>
  )
}
