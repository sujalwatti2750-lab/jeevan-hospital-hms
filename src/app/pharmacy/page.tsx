'use client'

import { useState } from 'react'
import StaffShell, { EmptyState, StatCard } from '@/components/StaffShell'
import { PillIcon, ReceiptIcon } from '@/components/icons/MedicalIcons'

const sampleRx = [
  {
    id: 'RX-2041',
    patient: 'A. Sharma',
    doctor: 'Dr. Suman Nag',
    items: ['Atenolol 50mg', 'Metformin 500mg', 'Vitamin D3 4000 IU'],
    dispensed: false,
  },
  {
    id: 'RX-2038',
    patient: 'R. Verma',
    doctor: 'Dr. O.P. Nag',
    items: ['Insulin Glargine 10u', 'Amlodipine 5mg'],
    dispensed: true,
  },
  {
    id: 'RX-2035',
    patient: 'K. Singh',
    doctor: 'Dr. O.P. Nag',
    items: ['Salbutamol Inhaler 200mcg', 'Prednisolone 10mg'],
    dispensed: false,
  },
]

export default function PharmacyPanel() {
  const [tab, setTab] = useState('queue')

  const tabs = [
    { id: 'queue', label: 'Prescription Queue' },
    { id: 'dispensed', label: 'Dispensed Today' },
    { id: 'inventory', label: 'Stock' },
  ]

  return (
    <StaffShell
      role="pharmacy"
      roleLabel="Pharmacy"
      title="Pharmacy Panel"
      subtitle="Process active prescriptions, track dispense status, and manage inventory."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === 'queue' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Pending" value="2" accent="blue" />
            <StatCard label="Dispensed Today" value="1" accent="teal" />
            <StatCard label="Low Stock" value="3" accent="red" />
            <StatCard label="Revenue Today" value="₹1,200" />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">Active Prescriptions</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {sampleRx.map((rx) => (
                <div key={rx.id} className="px-5 py-4 flex items-start justify-between hover:bg-slate-50">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-xs font-mono text-slate-400">{rx.id}</span>
                      <span className="font-bold text-sm text-slate-900">{rx.patient}</span>
                      <span className="text-xs text-slate-500">{rx.doctor}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {rx.items.map((item) => (
                        <span
                          key={item}
                          className="text-xs bg-teal-50 border border-teal-200 text-teal-700 px-2 py-0.5 rounded-full"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    disabled={rx.dispensed}
                    className={`shrink-0 ml-4 text-xs font-bold px-4 py-2.5 rounded-lg transition ${
                      rx.dispensed
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-teal-600 hover:bg-teal-700 text-white'
                    }`}
                  >
                    {rx.dispensed ? (
                    <div className="flex items-center gap-1">
                      <PillIcon className="w-3 h-3 text-teal-400" />
                      Dispensed
                    </div>
                  ) : 'Mark Dispensed'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'dispensed' && (
        <EmptyState
          icon={<PillIcon className="w-8 h-8 text-teal-600" />}
          title="Dispensed prescriptions"
          hint="Marked-dispensed prescriptions with receipt reference, itemised totals, and time-stamped history."
        />
      )}

      {tab === 'inventory' && (
        <EmptyState
          icon="📦"
          title="Stock management"
          hint="Track inventory levels, reorder points, and batch/expiry data for all dispensed items."
        />
      )}
    </StaffShell>
  )
}
