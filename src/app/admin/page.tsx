'use client'

import { useState } from 'react'
import StaffShell, { EmptyState, StatCard } from '@/components/StaffShell'

const departments = [
  'Asthma',
  'Hypertension',
  'Diabetes',
  'Cardiology',
  'Nephrology',
  'Epilepsy',
  'Stroke',
  'Dermatology',
  'Orthopedics',
  'Gastroenterology',
  'Migraine',
  'Urinary Care',
  'Obstetrics & Gynaecology',
]

const auditSample = [
  { ts: '2026-12-29 10:42', actor: 'lab-admin', action: 'verify_form_f', record: 'DO-1042' },
  { ts: '2026-12-29 09:58', actor: 'reception', action: 'create_invoice', record: 'INV-2210' },
  { ts: '2026-12-28 18:30', actor: 'doctor', action: 'prescription_issue', record: 'RX-2041' },
  { ts: '2026-12-28 17:12', actor: 'admin', action: 'update_clinic_settings', record: 'settings' },
]

export default function AdminPanel() {
  const [tab, setTab] = useState('analytics')

  const tabs = [
    { id: 'analytics', label: 'Analytics' },
    { id: 'settings', label: 'Clinic Settings' },
    { id: 'masters', label: 'Masters (Dept/Doctor/Service)' },
    { id: 'staff', label: 'Staff & Roles' },
    { id: 'audit', label: 'Audit Logs' },
  ]

  return (
    <StaffShell
      role="admin"
      roleLabel="Admin"
      title="Hospital Admin"
      subtitle="Analytics, settings, masters, staff roles and a read-only audit trail."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <StatCard label="OPD Today" value="28" accent="teal" />
            <StatCard label="New Patients" value="6" />
            <StatCard label="Pending Callbacks" value="3" accent="blue" />
            <StatCard label="Diagnostic Orders" value="11" />
            <StatCard label="Avg Wait" value="18m" />
            <StatCard label="Revenue Today" value="₹18,400" accent="red" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h3 className="font-bold text-slate-900 mb-4">Department Breakdown (Today)</h3>
              <div className="space-y-3">
                {[
                  { dept: 'Cardiology', count: 9, pct: 60 },
                  { dept: 'Diabetes', count: 7, pct: 47 },
                  { dept: 'Orthopedics', count: 5, pct: 33 },
                  { dept: 'Asthma', count: 4, pct: 27 },
                  { dept: 'General / Other', count: 3, pct: 20 },
                ].map((r) => (
                  <div key={r.dept}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-slate-700 font-medium">{r.dept}</span>
                      <span className="text-slate-500 text-xs">{r.count} patients</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div className="h-full bg-teal-500" style={{ width: `${r.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h3 className="font-bold text-slate-900 mb-4">Revenue Summary</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Consultations', value: '₹8,400' },
                  { label: 'Diagnostics', value: '₹5,200' },
                  { label: 'Pharmacy', value: '₹1,200' },
                  { label: 'Pending', value: '₹3,600' },
                ].map((r) => (
                  <div key={r.label} className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <p className="text-xs text-slate-500">{r.label}</p>
                    <p className="text-xl font-black text-slate-900 mt-1">{r.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 max-w-2xl">
          <h3 className="font-bold text-slate-900">Clinic Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Hospital Name</label>
              <input
                defaultValue="Jeevan Hospital"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email (optional)</label>
              <input
                type="email"
                placeholder="Not yet published"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Phone 1</label>
              <input
                defaultValue="7974495288"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Phone 2</label>
              <input
                defaultValue="9509643085"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <label className="text-sm text-slate-600">
              <input type="checkbox" defaultChecked className="mr-2" /> 24×7 Emergency flag
            </label>
            <button className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold px-5 py-2.5 rounded-lg">
              Save Settings
            </button>
          </div>
        </div>
      )}

      {tab === 'masters' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">Departments ({departments.length})</h3>
              <button className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg">
                + Add Department
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {departments.map((d) => (
                <span key={d} className="text-sm bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full text-slate-700">
                  {d}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h3 className="font-bold text-slate-900 mb-3">Doctors</h3>
              <div className="space-y-2 text-sm">
                <p className="text-slate-700">Dr. O.P. Nag · Internal Medicine · ₹300</p>
                <p className="text-slate-700">Dr. Suman Nag · Cardiology · ₹500</p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h3 className="font-bold text-slate-900 mb-3">Diagnostic Services</h3>
              <div className="space-y-2 text-sm">
                <p className="text-slate-700">Sonography · ₹500 · Form F</p>
                <p className="text-slate-700">X-Ray · ₹200</p>
                <p className="text-slate-700">ECG · ₹300</p>
                <p className="text-slate-700">Pathology · ₹400+</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'staff' && (
        <EmptyState
          icon="👥"
          title="Staff & role assignment"
          hint="Assign or revoke patient, reception, doctor, lab, pharmacy and admin roles to linked auth.users accounts."
        />
      )}

      {tab === 'audit' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Audit Log (read-only)</h3>
            <div className="flex gap-2">
              <input
                placeholder="Filter action…"
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
              <select className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white">
                <option>Last 7 days</option>
                <option>Last 30 days</option>
                <option>Today</option>
              </select>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {auditSample.map((a) => (
              <div key={a.record + a.ts} className="px-5 py-3 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400 w-32 shrink-0">{a.ts}</span>
                  <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded">{a.action}</span>
                  <span className="text-slate-600">{a.record}</span>
                </div>
                <span className="text-xs text-slate-400">{a.actor}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </StaffShell>
  )
}
