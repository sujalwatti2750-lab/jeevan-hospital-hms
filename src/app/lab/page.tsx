'use client'

import { useState } from 'react'
import StaffShell, { EmptyState, StatCard } from '@/components/StaffShell'
import { FolderIcon, AlertTriangleIcon } from '@/components/icons/MedicalIcons'

const sampleOrders = [
  {
    id: 'DO-1042',
    patient: 'A. Sharma',
    service: 'Sonography (Ultrasound)',
    requiresFormF: true,
    formFVerified: false,
  },
  {
    id: 'DO-1038',
    patient: 'R. Verma',
    service: 'X-Ray',
    requiresFormF: false,
    formFVerified: false,
  },
  {
    id: 'DO-1035',
    patient: 'K. Singh',
    service: 'ECG',
    requiresFormF: false,
    formFVerified: false,
  },
]

export default function LabPanel() {
  const [tab, setTab] = useState('orders')

  const tabs = [
    { id: 'orders', label: 'Diagnostic Orders' },
    { id: 'reports', label: 'Published Reports' },
    { id: 'formf', label: 'Form F Verification' },
  ]

  return (
    <StaffShell
      role="lab"
      roleLabel="Lab"
      title="Diagnostics & Laboratory"
      subtitle="Process diagnostic orders, verify PC&PNDT Form F, and publish reports securely."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === 'orders' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Pending Orders" value="3" accent="blue" />
            <StatCard label="Awaiting Form F" value="1" accent="red" />
            <StatCard label="Processing" value="2" />
            <StatCard label="Completed Today" value="9" accent="teal" />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">Lab Processing Queue</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {sampleOrders.map((o) => (
                <div key={o.id} className="px-5 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-mono text-slate-400">{o.id}</span>
                    <div>
                      <p className="font-bold text-sm text-slate-900">{o.service}</p>
                      <p className="text-xs text-slate-500">{o.patient}</p>
                    </div>
                    {o.requiresFormF && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          o.formFVerified
                            ? 'bg-teal-100 text-teal-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {o.formFVerified ? 'FORM F VERIFIED' : 'FORM F REQUIRED'}
                      </span>
                    )}
                  </div>
                  <button
                    disabled={o.requiresFormF && !o.formFVerified}
                    className={`text-xs font-bold px-4 py-2 rounded-lg transition ${
                      o.requiresFormF && !o.formFVerified
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-teal-600 hover:bg-teal-700 text-white'
                    }`}
                  >
                    {o.requiresFormF && !o.formFVerified ? 'Locked' : 'Process →'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <EmptyState
          icon={<FolderIcon className="w-8 h-8 text-teal-600" />}
          title="No reports published yet"
          hint="Completed reports are uploaded to the private clinical-reports bucket and shared with patients via secure, short-lived signed URLs."
        />
      )}

      {tab === 'formf' && (
        <div className="space-y-6">
          {/* Hard PC&PNDT compliance gate */}
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6">
            <div className="flex items-start gap-3">
              <AlertTriangleIcon className="w-6 h-6 text-red-600 shrink-0" />
              <div>
                <h3 className="font-bold text-red-800">PC & PNDT Compliance Gate</h3>
                <p className="text-sm text-red-700 mt-1">
                  Sonography orders (requires_form_f = true) CANNOT be finalized or uploaded until
                  Form F is explicitly verified. This is a hard block enforced at the database and
                  application layer.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-slate-900">Verify Form F</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Form F Reference Number
                </label>
                <input
                  type="text"
                  placeholder="e.g., FF/2026/0042"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Verified By
                </label>
                <input
                  type="text"
                  defaultValue="Lab Supervisor"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>
            </div>
            <p className="text-xs text-slate-400">
              Verification timestamp is auto-recorded. A matching entry is written to audit_logs.
            </p>
            <button className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-lg text-sm">
              Save Form F Verification
            </button>
          </div>
        </div>
      )}
    </StaffShell>
  )
}
