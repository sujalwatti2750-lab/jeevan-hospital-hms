'use client'

import { useState } from 'react'
import StaffShell, { EmptyState, StatCard } from '@/components/StaffShell'
import { CalendarIcon, ClipboardIcon, ActivityIcon, ReceiptIcon, UltrasoundIcon } from '@/components/icons/MedicalIcons'

export default function PatientPortal() {
  const [tab, setTab] = useState('appointments')

  const tabs = [
    { id: 'appointments', label: 'Appointments & Tokens' },
    { id: 'prescriptions', label: 'Prescriptions' },
    { id: 'reports', label: 'Diagnostic Reports' },
    { id: 'invoices', label: 'Invoices' },
  ]

  return (
    <StaffShell
      role="patient"
      roleLabel="Patient Portal"
      title="My Health Dashboard"
      subtitle="Track your visits, prescriptions, reports and payments."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === 'appointments' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Upcoming" value="1" accent="teal" />
            <StatCard label="Past Visits" value="4" />
            <StatCard label="Active Token" value="—" />
            <StatCard label="Pending Payment" value="₹0" accent="red" />
          </div>
          <EmptyState
            icon={<CalendarIcon className="w-8 h-8 text-teal-600" />}
            title="No active appointments"
            hint="Your upcoming and past OPD visits, along with live token tracking, will appear here. Book from the public page to get started."
          />
        </div>
      )}

      {tab === 'prescriptions' && (
        <EmptyState
          icon={<ClipboardIcon className="w-8 h-8 text-teal-600" />}
          title="No prescriptions yet"
          hint="Prescriptions issued by your doctor will be available here as printable, shareable copies."
        />
      )}

      {tab === 'reports' && (
        <EmptyState
          icon={<UltrasoundIcon className="w-8 h-8 text-teal-600" />}
          title="No diagnostic reports"
          hint="X-Ray, ECG, Sonography and Pathology reports you have ordered will be downloadable here securely."
        />
      )}

      {tab === 'invoices' && (
        <EmptyState
          icon={<ReceiptIcon className="w-8 h-8 text-teal-600" />}
          title="No invoices found"
          hint="Bills for consultations, diagnostics and pharmacy items will appear here with receipt numbers and paid/pending status."
        />
      )}
    </StaffShell>
  )
}
