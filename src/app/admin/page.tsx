'use client'

import { useEffect, useMemo, useState } from 'react'
import StaffShell, { StatCard } from '@/components/StaffShell'
import {
  UserCheckIcon,
  ShieldCheckIcon,
  PlusIcon,
  TrashIcon,
  SearchIcon,
  UploadIcon,
  CheckCircleIcon,
  MegaphoneIcon,
  ImageIcon,
} from '@/components/icons/MedicalIcons'
import {
  getRegistry,
  saveRegistry,
  makeUniqueId,
  initialsOf,
  type RegistryEntry,
  type RegistryRole,
} from '@/lib/registry'

interface GalleryImage {
  url: string
  caption: string
  uploadedBy: string
  uploadedAt: string
}


const ADMIN_ID = 'ADM-001'

type AdmStatus = 'admitted' | 'critical' | 'stable' | 'discharged'

interface Admission {
  id: string
  name: string
  age: number
  gender: string
  dept: string
  doctor: string
  bed: string
  admittedOn: string // ISO date
  status: AdmStatus
  daysInPatient?: number
}

const ADMISSIONS: Admission[] = [
  { id: 'IPD-101', name: 'Anil Sharma', age: 42, gender: 'Male', dept: 'Cardiology', doctor: 'Dr. Suman Nag', bed: 'CCU-04', admittedOn: '2026-12-30', status: 'admitted' },
  { id: 'IPD-102', name: 'Lakshmi Devi', age: 67, gender: 'Female', dept: 'Cardiology', doctor: 'Dr. Suman Nag', bed: 'GEN-11', admittedOn: '2026-12-30', status: 'critical' },
  { id: 'IPD-098', name: 'Ramesh Verma', age: 55, gender: 'Male', dept: 'Diabetes', doctor: 'Dr. O.P. Nag', bed: 'MED-07', admittedOn: '2026-12-27', status: 'stable' },
  { id: 'IPD-093', name: 'Mohan Gupta', age: 61, gender: 'Male', dept: 'Pulmonology', doctor: 'Dr. O.P. Nag', bed: 'GEN-02', admittedOn: '2026-12-19', status: 'admitted', daysInPatient: 11 },
  { id: 'IPD-081', name: 'Kavita Singh', age: 34, gender: 'Female', dept: 'General', doctor: 'Dr. O.P. Nag', bed: 'GEN-09', admittedOn: '2026-12-05', status: 'discharged', daysInPatient: 22 },
  { id: 'IPD-077', name: 'Bharat Sahu', age: 38, gender: 'Male', dept: 'Orthopedics', doctor: 'Dr. O.P. Nag', bed: 'OR-03', admittedOn: '2026-11-28', status: 'discharged', daysInPatient: 27 },
]

const ADM_STATUS: Record<AdmStatus, { label: string; cls: string }> = {
  admitted: { label: 'Admitted', cls: 'bg-teal-100 text-teal-700' },
  critical: { label: 'Critical', cls: 'bg-red-100 text-red-700' },
  stable: { label: 'Stable', cls: 'bg-blue-100 text-blue-700' },
  discharged: { label: 'Discharged', cls: 'bg-slate-100 text-slate-500' },
}

function within(period: 'day' | 'week' | 'month', dateStr: string, now: Date): boolean {
  const d = new Date(dateStr)
  if (period === 'day') {
    return d.toDateString() === now.toDateString()
  }
  const start = new Date(now)
  if (period === 'week') {
    start.setDate(now.getDate() - 6)
  } else {
    start.setDate(1)
  }
  return d >= start && d <= now
}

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
  const [admissionFilter, setAdmissionFilter] = useState<'day' | 'week' | 'month' | 'all'>('all')
  const [admissionSort, setAdmissionSort] = useState<'date' | 'status' | 'name'>('date')

  // Resolve "now" only in the browser so the prerender never calls new Date().
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
  }, [])

  // Registry (doctors, nurses, patients, beds) — loaded in the browser only.
  const [registry, setRegistry] = useState<RegistryEntry[]>([])
  const [regRole, setRegRole] = useState<RegistryRole>('doctor')
  const [regFilter, setRegFilter] = useState<RegistryRole | 'all'>('all')
  const [regName, setRegName] = useState('')
  const [regMeta, setRegMeta] = useState('')
  const [regPhoto, setRegPhoto] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regPhone, setRegPhone] = useState('')
  const [regSearch, setRegSearch] = useState('')
  const [registryMsg, setRegistryMsg] = useState<string | null>(null)

  // Broadcast state
  const [broadcastMessage, setBroadcastMessage] = useState('')
  const [broadcastSuccess, setBroadcastSuccess] = useState<string | null>(null)

  // Gallery state
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([])
  const [galleryFile, setGalleryFile] = useState<File | null>(null)
  const [galleryCaption, setGalleryCaption] = useState('')

  useEffect(() => {
    setRegistry(getRegistry())
  }, [])

  useEffect(() => {
    const saved = localStorage.getItem('jeevan_gallery')
    if (saved) {
      try {
        setGalleryImages(JSON.parse(saved))
      } catch {}
    }
  }, [])

  const addRegistryEntry = () => {
    if (!regName.trim()) {
      setRegistryMsg('Enter a name to add.')
      return
    }
    const nowStr = now ? now.toISOString() : new Date().toISOString()
    const next = [
      ...registry,
      {
        id: makeUniqueId(regRole, registry),
        role: regRole,
        name: regName.trim(),
        photo: regPhoto,
        verified: false,
        meta: regMeta.trim() || undefined,
        phone: regPhone.trim() || undefined,
        password: regPassword.trim() || undefined,
        createdAt: now ? now.toISOString().slice(0, 10) : '',
        isPresent: true,
        callToken: `CALL-${String(registry.length + 1).padStart(3, '0')}`,
        createdBy: ADMIN_ID,
        updatedAt: nowStr,
      },
    ]
    setRegistry(next)
    saveRegistry(next)
    setRegName('')
    setRegMeta('')
    setRegPhoto('')
    setRegPassword('')
    setRegPhone('')
  }

  const toggleVerified = (id: string) => {
    const next = registry.map((e) => (e.id === id ? { ...e, verified: !e.verified } : e))
    setRegistry(next)
    saveRegistry(next)
  }

  const removeRegistryEntry = (id: string) => {
    const next = registry.filter((e) => e.id !== id)
    setRegistry(next)
    saveRegistry(next)
  }

  const handlePhotoUpload = (file: File | null) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setRegPhoto(String(reader.result || ''))
    reader.readAsDataURL(file)
  }

  const visibleRegistry = registry.filter((e) => {
    const q = regSearch.trim().toLowerCase()
    const matchesRole = regFilter === 'all' || e.role === regFilter
    const matchesQ = !q || e.name.toLowerCase().includes(q) || e.id.toLowerCase().includes(q)
    return matchesRole && matchesQ
  })

  const filteredAdmissions = useMemo(() => {
    const list = ADMISSIONS.filter((a) => {
      if (admissionFilter === 'all') return true
      if (!now) return true
      return within(admissionFilter, a.admittedOn, now)
    })
    const sorted = [...list].sort((a, b) => {
      if (admissionSort === 'name') return a.name.localeCompare(b.name)
      if (admissionSort === 'status') return a.status.localeCompare(b.status)
      return b.admittedOn.localeCompare(a.admittedOn)
    })
    return sorted
  }, [admissionFilter, admissionSort, now])

  const inpatientCensus = useMemo(() => {
    const active = ADMISSIONS.filter((a) => a.status !== 'discharged')
    return {
      total: active.length,
      critical: active.filter((a) => a.status === 'critical').length,
      stable: active.filter((a) => a.status === 'stable').length,
      admittedToday: now ? ADMISSIONS.filter((a) => within('day', a.admittedOn, now)).length : 0,
      dischargedThisWeek: now ? ADMISSIONS.filter((a) => a.status === 'discharged' && within('week', a.admittedOn, now)).length : 0,
    }
  }, [now])

  const tabs = [
    { id: 'analytics', label: 'Analytics' },
    { id: 'admissions', label: 'In-Patient Admissions' },
    { id: 'settings', label: 'Clinic Settings' },
    { id: 'broadcast', label: 'Broadcast' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'masters', label: 'Masters (Dept/Doctor/Service)' },
    { id: 'staff', label: 'Registry (Doc/Nurse/Patient/Bed)' },
    { id: 'audit', label: 'Audit Logs' },
  ]

  const handleGalleryUpload = () => {
    if (!galleryFile) return
    const reader = new FileReader()
    reader.onload = () => {
      const newImage: GalleryImage = {
        url: reader.result as string,
        caption: galleryCaption,
        uploadedBy: 'Admin',
        uploadedAt: new Date().toISOString(),
      }
      const updated = [...galleryImages, newImage]
      setGalleryImages(updated)
      localStorage.setItem('jeevan_gallery', JSON.stringify(updated))
      setGalleryFile(null)
      setGalleryCaption('')
    }
    reader.readAsDataURL(galleryFile)
  }

  const sendBroadcast = () => {
    if (!broadcastMessage.trim()) return
    setBroadcastSuccess(`Broadcast sent: "${broadcastMessage}" to all connected patients.`)
    setBroadcastMessage('')
    setTimeout(() => setBroadcastSuccess(null), 3000)
  }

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

      {tab === 'admissions' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <StatCard label="In-Patient Census" value={inpatientCensus.total} accent="teal" />
            <StatCard label="Critical" value={inpatientCensus.critical} accent="red" />
            <StatCard label="Stable" value={inpatientCensus.stable} accent="blue" />
            <StatCard label="Admitted Today" value={inpatientCensus.admittedToday} />
            <StatCard label="Discharged (7d)" value={inpatientCensus.dischargedThisWeek} />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900">In-Patient Admissions</h3>
                <p className="text-xs text-slate-400">Showing {filteredAdmissions.length} of {ADMISSIONS.length} records</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                  {(['day', 'week', 'month', 'all'] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setAdmissionFilter(p)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition ${
                        admissionFilter === p ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <select
                  value={admissionSort}
                  onChange={(e) => setAdmissionSort(e.target.value as 'date' | 'status' | 'name')}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white outline-none"
                >
                  <option value="date">Sort: Newest first</option>
                  <option value="status">Sort: Status</option>
                  <option value="name">Sort: Name A–Z</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">
                    <th className="px-5 py-3">Patient</th>
                    <th className="px-4 py-3">Dept</th>
                    <th className="px-4 py-3">Doctor</th>
                    <th className="px-4 py-3">Bed</th>
                    <th className="px-4 py-3">Admitted</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAdmissions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-sm text-slate-400">
                        No admissions in this period.
                      </td>
                    </tr>
                  ) : (
                    filteredAdmissions.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5">
                          <p className="font-bold text-slate-900">{a.name}</p>
                          <p className="text-xs text-slate-400">{a.id} · {a.age} · {a.gender}</p>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">{a.dept}</td>
                        <td className="px-4 py-3.5 text-slate-600">{a.doctor}</td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-700">{a.bed}</td>
                        <td className="px-4 py-3.5">
                          <p className="text-slate-700">{new Date(a.admittedOn).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                          {a.daysInPatient != null && <p className="text-[11px] text-slate-400">{a.daysInPatient} days in patient</p>}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={`text-xs font-bold px-3 py-1 rounded-full ${ADM_STATUS[a.status].cls}`}>
                            {ADM_STATUS[a.status].label}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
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

      {tab === 'broadcast' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <MegaphoneIcon size={18} className="text-teal-600" />
              Broadcast to Patients
            </h3>
            <p className="text-xs text-slate-500 mb-4">Send announcements to all patients in the OPD queue.</p>

            {broadcastSuccess && (
              <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-3">
                <CheckCircleIcon size={16} className="text-emerald-600" />
                <p className="text-xs text-emerald-700">{broadcastSuccess}</p>
              </div>
            )}

            <textarea
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              placeholder="Enter broadcast message (e.g., Emergency shutdown notice, doctor change announcements, etc.)..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 outline-none resize-none"
            />
            <button
              onClick={sendBroadcast}
              disabled={!broadcastMessage.trim()}
              className="mt-4 w-full sm:w-auto bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white font-bold px-6 py-3 rounded-xl transition flex items-center justify-center gap-2"
            >
              <MegaphoneIcon size={16} /> Send Broadcast
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <h4 className="font-bold text-slate-900 mb-3 text-sm">Recent Broadcasts</h4>
            <div className="space-y-3 text-sm">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="font-bold text-slate-900">Dr. Suman Nag - Cardiology</p>
                <p className="text-xs text-slate-500 mt-1">Oxygen concentrators available for pickup from O2 supply room</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'gallery' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <ImageIcon size={18} className="text-teal-600" />
              Hospital Gallery
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {galleryImages.length === 0 ? (
                <p className="text-xs text-slate-400 col-span-full">No images uploaded yet.</p>
              ) : (
                galleryImages.slice(-12).reverse().map((img, idx) => (
                  <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200">
                    <img src={img.url} alt={img.caption} className="w-full h-full object-cover" />
                    {img.caption && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 py-2">
                        <p className="text-xs text-white">{img.caption}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">Upload New Image</label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-2 rounded-lg cursor-pointer hover:bg-teal-100 transition">
                  <UploadIcon size={14} />
                  Choose File
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        setGalleryFile(file)
                        setGalleryCaption('')
                      }
                    }}
                  />
                </label>
                {galleryFile && (
                  <span className="text-xs text-slate-600">{galleryFile.name}</span>
                )}
              </div>

              {galleryFile && (
                <div className="mt-3">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Caption (optional)</label>
                  <input
                    type="text"
                    value={galleryCaption}
                    onChange={(e) => setGalleryCaption(e.target.value)}
                    placeholder="Image description..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              )}

              {galleryFile && (
                <button
                  onClick={handleGalleryUpload}
                  className="mt-3 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition flex items-center gap-2"
                >
                  <PlusIcon size={14} /> Upload Image
                </button>
              )}
            </div>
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
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Add form */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 lg:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <PlusIcon size={16} className="text-teal-600" />
                <h3 className="font-bold text-slate-900 text-sm">Add to Registry</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Type</label>
                  <select value={regRole} onChange={(e) => setRegRole(e.target.value as RegistryRole)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white outline-none">
                    <option value="doctor">Doctor</option>
                    <option value="nurse">Nurse</option>
                    <option value="receptionist">Receptionist</option>
                    <option value="pharmacist">Pharmacist</option>
                    <option value="wardboy">Wardboy</option>
                    <option value="worker">Worker</option>
                    <option value="patient">Patient</option>
                    <option value="bed">Bed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Full Name</label>
                  <input value={regName} onChange={(e) => setRegName(e.target.value)} placeholder={
                    regRole === 'bed' ? 'e.g. GEN-05' :
                    regRole === 'doctor' ? 'e.g. Dr. Anjali Rao' :
                    regRole === 'nurse' ? 'e.g. Priya Verma' :
                    regRole === 'receptionist' ? 'e.g. Anjali Rao' :
                    regRole === 'pharmacist' ? 'e.g. Vijay Patel' :
                    regRole === 'wardboy' ? 'e.g. Mohan Das' :
                    regRole === 'worker' ? 'e.g. Sita Rai' :
                    'e.g. Patient Name'
                  } className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">
                    {regRole === 'doctor' ? 'Department' : regRole === 'nurse' ? 'Ward / Post' : regRole === 'bed' ? 'Ward' : regRole === 'patient' ? 'Patient ID / MR No.' : regRole === 'receptionist' ? 'Desk / Post' : regRole === 'pharmacist' ? 'Pharmacy Section' : regRole === 'wardboy' ? 'Ward' : regRole === 'worker' ? 'Area (e.g. Housekeeping)' : 'Notes'}
                  </label>
                  <input value={regMeta} onChange={(e) => setRegMeta(e.target.value)} placeholder="e.g. Cardiology" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Photo (optional)</label>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                      {regPhoto ? (
                        <img src={regPhoto} alt="preview" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xs font-bold text-slate-400">{initialsOf(regName || 'AB')}</span>
                      )}
                    </div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-2 rounded-lg cursor-pointer hover:bg-teal-100 transition">
                      <UploadIcon size={14} /> Upload
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload(e.target.files?.[0] ?? null)} />
                    </label>
                    {regPhoto && (
                      <button onClick={() => setRegPhoto('')} className="text-xs text-slate-400 hover:text-red-500">Remove</button>
                    )}
                  </div>
                </div>
                <button onClick={addRegistryEntry} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-2 transition">
                  <PlusIcon size={14} /> Add {
                    regRole === 'doctor' ? 'Doctor' :
                    regRole === 'nurse' ? 'Nurse' :
                    regRole === 'receptionist' ? 'Receptionist' :
                    regRole === 'pharmacist' ? 'Pharmacist' :
                    regRole === 'wardboy' ? 'Wardboy' :
                    regRole === 'worker' ? 'Worker' :
                    regRole === 'bed' ? 'Bed' :
                    regRole === 'patient' ? 'Patient' :
                    regRole.charAt(0).toUpperCase() + regRole.slice(1)
                  }
                </button>
                <p className="text-[11px] text-slate-400">
                  A unique ID ({makeUniqueId(regRole, registry)}) is assigned automatically. It stays unverified until you mark it verified below — only verified IDs can sign in.
                </p>
              </div>
            </div>

            {/* Registry table */}
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <UserCheckIcon size={16} className="text-teal-600" /> Registry ({registry.length})
                </h3>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <SearchIcon size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input value={regSearch} onChange={(e) => setRegSearch(e.target.value)} placeholder="Search name or ID…" className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 outline-none" />
                  </div>
                  <select value={regFilter} onChange={(e) => setRegFilter(e.target.value as RegistryRole | 'all')} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white outline-none">
                    <option value="all">All</option>
                    <option value="doctor">Doctors</option>
                    <option value="nurse">Nurses</option>
                    <option value="receptionist">Receptionists</option>
                    <option value="pharmacist">Pharmacists</option>
                    <option value="wardboy">Wardboys</option>
                    <option value="worker">Workers</option>
                    <option value="patient">Patients</option>
                    <option value="bed">Beds</option>
                  </select>
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {visibleRegistry.length === 0 ? (
                  <div className="px-5 py-10 text-center text-sm text-slate-400">No registry entries match.</div>
                ) : (
                  visibleRegistry.map((e) => (
                    <div key={e.id} className="px-5 py-3.5 flex items-center gap-4 hover:bg-slate-50">
                      <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                        {e.photo ? (
                          <img src={e.photo} alt={e.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xs font-black text-slate-500">{initialsOf(e.name)}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm text-slate-900 truncate">
                          {e.name}
                          {e.meta && <span className="text-slate-400 font-normal text-xs"> · {e.meta}</span>}
                        </p>
                        <p className="text-xs text-slate-500">
                          <span className="font-mono font-bold text-slate-700">{e.id}</span> · {e.role}
                        </p>
                      </div>
                      <button
                        onClick={() => toggleVerified(e.id)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-full transition flex items-center gap-1 ${
                          e.verified
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {e.verified ? <CheckCircleIcon size={12} /> : <ShieldCheckIcon size={12} />}
                        {e.verified ? 'Verified' : 'Unverified'}
                      </button>
                      <button onClick={() => removeRegistryEntry(e.id)} className="p-2 text-slate-300 hover:text-red-500 rounded-lg transition">
                        <TrashIcon size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {registryMsg && <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5">{registryMsg}</p>}

          <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 flex items-start gap-3">
            <ShieldCheckIcon size={20} className="text-teal-600 shrink-0 mt-0.5" />
            <p className="text-xs text-teal-900 leading-relaxed">
              <strong>How sign-in works:</strong> Doctors and nurses sign in from the login page by entering their <em>Staff ID</em> (e.g. DOC-001). Only <strong>verified</strong> entries are accepted. Mark an entry unverified to block its sign-in.
            </p>
          </div>
        </div>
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
