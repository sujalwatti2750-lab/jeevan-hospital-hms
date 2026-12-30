'use client'

import { useMemo, useState } from 'react'
import StaffShell, { StatCard } from '@/components/StaffShell'
import {
  FolderIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  UltrasoundIcon,
  FileTextIcon,
  MicroscopeIcon,
  TestTubeIcon,
  UploadIcon,
  DownloadIcon,
} from '@/components/icons/MedicalIcons'

interface LabOrder {
  id: string
  patientName: string
  patientPhone: string
  doctorName: string
  serviceName: string
  category: 'Radiology' | 'Pathology' | 'Cardiology'
  requiresFormF: boolean
  formFVerified: boolean
  formFRef?: string
  status: 'pending' | 'processing' | 'report_ready' | 'completed'
  orderTime: string
}

interface PublishedReport {
  id: string
  orderId: string
  patientName: string
  serviceName: string
  category: string
  verifiedBy: string
  publishDate: string
  downloadUrl: string
}

const INITIAL_LAB_ORDERS: LabOrder[] = [
  {
    id: 'LAB-2026-081',
    patientName: 'Anil Sharma',
    patientPhone: '98••• ••210',
    doctorName: 'Dr. Suman Nag',
    serviceName: '12-Lead Electrocardiogram (ECG)',
    category: 'Cardiology',
    requiresFormF: false,
    formFVerified: false,
    status: 'report_ready',
    orderTime: '09:20 AM',
  },
  {
    id: 'LAB-2026-082',
    patientName: 'Premlata Markam',
    patientPhone: '982•• ••44',
    doctorName: 'Dr. Suman Nag',
    serviceName: 'Obstetric Ultrasound (Pelvis / Abdomen)',
    category: 'Radiology',
    requiresFormF: true,
    formFVerified: false,
    status: 'pending',
    orderTime: '09:45 AM',
  },
  {
    id: 'LAB-2026-083',
    patientName: 'Ramesh Verma',
    patientPhone: '94••• ••876',
    doctorName: 'Dr. O.P. Nag',
    serviceName: 'Glycated Hemoglobin (HbA1c)',
    category: 'Pathology',
    requiresFormF: false,
    formFVerified: false,
    status: 'processing',
    orderTime: '10:05 AM',
  },
  {
    id: 'LAB-2026-084',
    patientName: 'Sunita Bai',
    patientPhone: '99••• ••519',
    doctorName: 'Dr. O.P. Nag',
    serviceName: 'Complete Blood Count (CBC)',
    category: 'Pathology',
    requiresFormF: false,
    formFVerified: false,
    status: 'pending',
    orderTime: '10:15 AM',
  },
]

const INITIAL_REPORTS: PublishedReport[] = [
  {
    id: 'REP-901',
    orderId: 'LAB-2026-078',
    patientName: 'Bharat Sahu',
    serviceName: 'Chest X-Ray PA View',
    category: 'Radiology',
    verifiedBy: 'Dr. R.K. Patel (Radiologist)',
    publishDate: '2026-12-29 08:45 AM',
    downloadUrl: '#',
  },
  {
    id: 'REP-902',
    orderId: 'LAB-2026-079',
    patientName: 'Lakshmi Devi',
    serviceName: 'Lipid Profile Complete',
    category: 'Pathology',
    verifiedBy: 'Dr. A. Minj (Pathologist)',
    publishDate: '2026-12-29 09:10 AM',
    downloadUrl: '#',
  },
]

export default function LabPanel() {
  const [tab, setTab] = useState('orders')
  const [orders, setOrders] = useState<LabOrder[]>(INITIAL_LAB_ORDERS)
  const [reports, setReports] = useState<PublishedReport[]>(INITIAL_REPORTS)

  // Form F Verification state
  const [formFTargetId, setFormFTargetId] = useState<string>('LAB-2026-082')
  const [formFRef, setFormFRef] = useState<string>('FF/CG/KNG/2026/089')
  const [verifiedBy, setVerifiedBy] = useState<string>('Dr. Suman Nag (Reg. CG-MC-4410)')
  const [declarationAccepted, setDeclarationAccepted] = useState<boolean>(true)
  const [verifyingNotice, setVerifyingNotice] = useState<string | null>(null)

  // Report publishing state
  const [publishingOrderId, setPublishingOrderId] = useState<string | null>(null)
  const [labFindings, setLabFindings] = useState<string>('')

  const stats = useMemo(() => ({
    pending: orders.filter((o) => o.status === 'pending').length,
    awaitingFormF: orders.filter((o) => o.requiresFormF && !o.formFVerified).length,
    processing: orders.filter((o) => o.status === 'processing').length,
    completed: reports.length,
  }), [orders, reports])

  const verifyFormF = () => {
    if (!formFRef || !declarationAccepted) return
    setOrders((prev) =>
      prev.map((o) =>
        o.id === formFTargetId ? { ...o, formFVerified: true, formFRef, status: 'processing' } : o
      )
    )
    setVerifyingNotice(`Form F (${formFRef}) verified successfully for ${formFTargetId}. Sonography processing unlocked & audit log written.`)
  }

  const markProcessing = (id: string) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: 'processing' } : o)))
  }

  const publishReport = (order: LabOrder) => {
    const newRep: PublishedReport = {
      id: `REP-${Math.floor(100 + Math.random() * 900)}`,
      orderId: order.id,
      patientName: order.patientName,
      serviceName: order.serviceName,
      category: order.category,
      verifiedBy: 'Dr. A. Minj (Chief Pathologist)',
      publishDate: new Date().toLocaleString('en-IN'),
      downloadUrl: '#',
    }
    setReports((prev) => [newRep, ...prev])
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: 'completed' } : o)))
    setPublishingOrderId(null)
    setLabFindings('')
  }

  const tabs = [
    { id: 'orders', label: 'Diagnostic Orders' },
    { id: 'formf', label: 'PC&PNDT Form F Verification' },
    { id: 'reports', label: 'Published Reports' },
  ]

  return (
    <StaffShell
      role="lab"
      roleLabel="Lab & Radiology"
      title="Diagnostics & Radiology Portal"
      subtitle="Process pathology & radiology orders, enforce PC&PNDT Form F compliance, and publish reports."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {verifyingNotice && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CheckCircleIcon size={20} className="text-emerald-600 shrink-0" />
            <p className="text-sm font-bold text-emerald-900">{verifyingNotice}</p>
          </div>
          <button onClick={() => setVerifyingNotice(null)} className="text-xs font-bold text-emerald-700 hover:text-emerald-900">Dismiss</button>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Pending Orders" value={stats.pending} accent="blue" />
            <StatCard label="Awaiting Form F" value={stats.awaitingFormF} accent="red" />
            <StatCard label="In Processing" value={stats.processing} accent="teal" />
            <StatCard label="Reports Published Today" value={stats.completed} />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Diagnostic Orders Processing Worklist</h3>
              <span className="text-xs text-slate-500">Jeevan Hospital Central Lab & Imaging Wing</span>
            </div>
            <div className="divide-y divide-slate-100">
              {orders.map((o) => (
                <div key={o.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50">
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-mono font-bold bg-slate-100 text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-200">
                      {o.id}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-900 text-base">{o.serviceName}</p>
                        {o.requiresFormF && (
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                            o.formFVerified ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'
                          }`}>
                            {o.formFVerified ? `Form F (${o.formFRef}) Verified` : 'Form F Required'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Patient: <strong>{o.patientName}</strong> ({o.patientPhone}) · Ref. Doctor: {o.doctorName} · {o.orderTime}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {o.requiresFormF && !o.formFVerified ? (
                      <button
                        onClick={() => {
                          setFormFTargetId(o.id)
                          setTab('formf')
                        }}
                        className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm transition"
                      >
                        <UltrasoundIcon size={14} /> Verify Form F to Unlock
                      </button>
                    ) : o.status === 'pending' ? (
                      <button
                        onClick={() => markProcessing(o.id)}
                        className="bg-lime-500 hover:bg-lime-600 text-slate-950 text-xs font-bold px-4 py-2.5 rounded-xl transition"
                      >
                        Start Processing
                      </button>
                    ) : o.status === 'processing' || o.status === 'report_ready' ? (
                      <button
                        onClick={() => setPublishingOrderId(o.id)}
                        className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition"
                      >
                        <UploadIcon size={14} /> Upload & Publish Report
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
                        Completed & Published
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Modal / Inline Report Uploader */}
          {publishingOrderId && (
            <div className="bg-slate-900 text-white border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h4 className="font-bold text-lg flex items-center gap-2">
                  <FileTextIcon size={18} className="text-teal-400" /> Upload Diagnostic Report — {publishingOrderId}
                </h4>
                <button onClick={() => setPublishingOrderId(null)} className="text-slate-400 hover:text-white text-xs font-bold">Cancel</button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Key Lab Findings & Interpretation
                </label>
                <textarea
                  rows={3}
                  value={labFindings}
                  onChange={(e) => setLabFindings(e.target.value)}
                  placeholder="Enter test result values, biological reference intervals, and radiologist/pathologist comments..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-lime-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <p className="text-xs text-slate-400">PDF document will be generated and signed with SHA-256 digital stamp.</p>
                <button
                  onClick={() => {
                    const order = orders.find((o) => o.id === publishingOrderId)
                    if (order) publishReport(order)
                  }}
                  className="bg-lime-500 hover:bg-lime-600 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-sm transition"
                >
                  <UploadIcon size={14} /> Publish Report to Patient EMR
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'formf' && (
        <div className="max-w-3xl space-y-6">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <AlertTriangleIcon size={24} className="text-red-600 shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-red-900 text-base">PC&PNDT Act 1994 Statutory Form F Verification Gate</h3>
                <p className="text-xs text-red-700 mt-1 leading-relaxed">
                  Compliance mandated under Pre-Conception and Pre-Natal Diagnostic Techniques Act, 1994 (Government of Chhattisgarh).
                  Ultrasound / Sonography procedures cannot proceed without recorded Form F registration details and doctor authorization.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm">
            <h4 className="font-bold text-slate-900 text-base">Form F Legal Verification Entry</h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Select Pending Ultrasound Order
                </label>
                <select
                  value={formFTargetId}
                  onChange={(e) => setFormFTargetId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white font-semibold outline-none focus:ring-2 focus:ring-red-500"
                >
                  {orders
                    .filter((o) => o.requiresFormF)
                    .map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.id} — {o.patientName} ({o.serviceName})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Form F Reference Serial Number
                </label>
                <input
                  type="text"
                  value={formFRef}
                  onChange={(e) => setFormFRef(e.target.value)}
                  placeholder="e.g. FF/CG/KNG/2026/089"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-red-500 outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                Radiologist / Authorized Medical Practitioner
              </label>
              <input
                type="text"
                value={verifiedBy}
                onChange={(e) => setVerifiedBy(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-red-500 outline-none"
              />
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3">
              <input
                type="checkbox"
                id="decl"
                checked={declarationAccepted}
                onChange={(e) => setDeclarationAccepted(e.target.checked)}
                className="mt-1 w-4 h-4 text-red-600 rounded focus:ring-red-500"
              />
              <label htmlFor="decl" className="text-xs text-slate-700 leading-relaxed cursor-pointer">
                <strong>Mandatory Statutory Declaration:</strong> I hereby certify that the sex of the fetus has not been determined or disclosed to anyone. Form F has been duly filled out, signed by the pregnant woman, and archived in compliance with District PC&PNDT Authorities.
              </label>
            </div>

            <button
              onClick={verifyFormF}
              disabled={!declarationAccepted || !formFRef}
              className={`w-full font-bold py-3.5 rounded-xl shadow-sm flex items-center justify-center gap-2 transition ${
                declarationAccepted && formFRef
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <CheckCircleIcon size={18} /> Complete Statutory Form F Verification & Unlock Order
            </button>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Published Diagnostic & Pathology Reports Repository</h3>
              <span className="text-xs text-slate-400">Secured with temporary signed URLs</span>
            </div>
            <div className="divide-y divide-slate-100">
              {reports.map((rep) => (
                <div key={rep.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 font-bold text-xs">
                      PDF
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">
                        {rep.serviceName} <span className="text-slate-400 font-normal">({rep.id})</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Patient: <strong>{rep.patientName}</strong> · Verified: {rep.verifiedBy} · Published: {rep.publishDate}
                      </p>
                    </div>
                  </div>

                  <button className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition shrink-0">
                    <DownloadIcon size={14} /> Download PDF Report
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  )
}
