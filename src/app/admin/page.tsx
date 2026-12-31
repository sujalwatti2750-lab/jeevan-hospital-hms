'use client'
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import StaffShell, { StatCard } from '@/components/StaffShell'
import AdminAnalyticsDashboard from '@/components/AdminAnalyticsDashboard'
import {
  useHmsState,
  addAdmissionInStore,
  updateAdmissionStatusInStore,
  addBroadcastInStore,
  addDepartmentInStore,
  saveClinicSettingsInStore,
  type HmsAdmission,
} from '@/lib/hms-store'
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
type AdmStatus = HmsAdmission['status']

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

export default function AdminPanel() {
  const hms = useHmsState()
  const [tab, setTab] = useState('analytics')
  const [admissionFilter, setAdmissionFilter] = useState<'day' | 'week' | 'month' | 'all'>('all')
  const [admissionSort, setAdmissionSort] = useState<'date' | 'status' | 'name'>('date')
  const [showAdmitForm, setShowAdmitForm] = useState(false)
  const [admitForm, setAdmitForm] = useState({
    name: '',
    age: '',
    gender: 'Male',
    dept: 'General Medicine',
    doctor: 'Dr. O.P. Nag',
    bed: '',
    status: 'admitted' as AdmStatus,
  })

  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
  }, [])

  // Clinic settings local form synced with store
  const [settingsForm, setSettingsForm] = useState(hms.clinicSettings)
  const [settingsSaved, setSettingsSaved] = useState(false)
  useEffect(() => {
    setSettingsForm(hms.clinicSettings)
  }, [hms.clinicSettings])

  // New department input
  const [newDept, setNewDept] = useState('')

  // Audit filter
  const [auditFilter, setAuditFilter] = useState('')

  // Registry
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
  const [lockedDevices, setLockedDevices] = useState<Record<string, boolean>>({})

  useEffect(() => {
    let active = true
    const loadLocks = async () => {
      try {
        const res = await fetch('/api/auth/device-session')
        if (!res.ok) return
        const data = (await res.json()) as {
          ok?: boolean
          sessions?: { staffId: string }[]
        }
        if (!active || !data.ok || !Array.isArray(data.sessions)) return
        const map: Record<string, boolean> = {}
        for (const s of data.sessions) {
          map[s.staffId.toUpperCase()] = true
        }
        setLockedDevices(map)
      } catch {
        // Ignore offline fetch failure
      }
    }
    void loadLocks()
    return () => {
      active = false
    }
  }, [tab])

  // Broadcast
  const [broadcastMessage, setBroadcastMessage] = useState('')
  const [broadcastSuccess, setBroadcastSuccess] = useState<string | null>(null)

  // Gallery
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
    setRegistryMsg(null)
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

  const toggleStockManager = (id: string) => {
    const next = registry.map((e) =>
      e.id === id ? { ...e, canManageStock: !e.canManageStock } : e,
    )
    setRegistry(next)
    saveRegistry(next)
  }

  const resetDeviceLock = async (staffId: string) => {
    try {
      const res = await fetch('/api/auth/device-session', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ staffId, force: true }),
      })
      if (res.ok) {
        setLockedDevices((prev) => {
          const next = { ...prev }
          delete next[staffId.toUpperCase()]
          return next
        })
        setRegistryMsg(`Device lock cleared for ${staffId}. Staff can sign in on a new device now.`)
      }
    } catch {
      setRegistryMsg(`Could not reset device lock for ${staffId}.`)
    }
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
    const list = hms.admissions.filter((a) => {
      if (admissionFilter === 'all') return true
      if (!now) return true
      return within(admissionFilter, a.admittedOn, now)
    })
    return [...list].sort((a, b) => {
      if (admissionSort === 'name') return a.name.localeCompare(b.name)
      if (admissionSort === 'status') return a.status.localeCompare(b.status)
      return b.admittedOn.localeCompare(a.admittedOn)
    })
  }, [hms.admissions, admissionFilter, admissionSort, now])

  const inpatientCensus = useMemo(() => {
    const active = hms.admissions.filter((a) => a.status !== 'discharged')
    return {
      total: active.length,
      critical: active.filter((a) => a.status === 'critical').length,
      stable: active.filter((a) => a.status === 'stable').length,
      admittedToday: now ? hms.admissions.filter((a) => within('day', a.admittedOn, now)).length : 0,
      dischargedThisWeek: now
        ? hms.admissions.filter((a) => a.status === 'discharged' && within('week', a.admittedOn, now)).length
        : 0,
    }
  }, [hms.admissions, now])

  const handleAdmitPatient = () => {
    if (!admitForm.name.trim() || !admitForm.bed.trim()) return
    addAdmissionInStore({
      name: admitForm.name,
      age: Number(admitForm.age) || 30,
      gender: admitForm.gender,
      dept: admitForm.dept,
      doctor: admitForm.doctor,
      bed: admitForm.bed,
      status: admitForm.status,
    })
    setAdmitForm({ name: '', age: '', gender: 'Male', dept: 'General Medicine', doctor: 'Dr. O.P. Nag', bed: '', status: 'admitted' })
    setShowAdmitForm(false)
  }

  const handleSaveSettings = () => {
    saveClinicSettingsInStore(settingsForm)
    setSettingsSaved(true)
    setTimeout(() => setSettingsSaved(false), 3000)
  }

  const handleAddDepartment = () => {
    if (!newDept.trim()) return
    addDepartmentInStore(newDept)
    setNewDept('')
  }

  const filteredAuditLogs = useMemo(() => {
    const q = auditFilter.trim().toLowerCase()
    if (!q) return hms.auditLogs
    return hms.auditLogs.filter(
      (a) =>
        a.action.toLowerCase().includes(q) ||
        a.record.toLowerCase().includes(q) ||
        a.actor.toLowerCase().includes(q),
    )
  }, [hms.auditLogs, auditFilter])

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
    addBroadcastInStore(broadcastMessage, 'Hospital Admin')
    setBroadcastSuccess(`Broadcast sent: "${broadcastMessage.trim()}" — now visible on the Patient Portal.`)
    setBroadcastMessage('')
    setTimeout(() => setBroadcastSuccess(null), 4000)
  }

  return (
    <StaffShell
      role="admin"
      roleLabel="Admin"
      title="Hospital Admin"
      subtitle="Analytics, settings, masters, staff roles and live audit trail."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === 'analytics' && <AdminAnalyticsDashboard onOpenTab={setTab} />}

      {tab === 'admissions' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <StatCard label="In-Patient Census" value={inpatientCensus.total} accent="teal" />
            <StatCard label="Critical" value={inpatientCensus.critical} accent="red" />
            <StatCard label="Stable" value={inpatientCensus.stable} accent="blue" />
            <StatCard label="Admitted Today" value={inpatientCensus.admittedToday} />
            <StatCard label="Discharged (7d)" value={inpatientCensus.dischargedThisWeek} />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowAdmitForm((v) => !v)}
              className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition"
            >
              <PlusIcon size={14} /> {showAdmitForm ? 'Close Form' : 'Admit Patient'}
            </button>
          </div>

          {showAdmitForm && (
            <div className="bg-white border border-teal-200 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 shadow-sm">
              <input
                value={admitForm.name}
                onChange={(e) => setAdmitForm({ ...admitForm, name: e.target.value })}
                placeholder="Patient full name"
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none"
              />
              <input
                type="number"
                value={admitForm.age}
                onChange={(e) => setAdmitForm({ ...admitForm, age: e.target.value })}
                placeholder="Age"
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none"
              />
              <input
                value={admitForm.bed}
                onChange={(e) => setAdmitForm({ ...admitForm, bed: e.target.value })}
                placeholder="Bed No. (e.g. GEN-04)"
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none"
              />
              <select
                value={admitForm.dept}
                onChange={(e) => setAdmitForm({ ...admitForm, dept: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none"
              >
                {hms.departments.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
              <select
                value={admitForm.doctor}
                onChange={(e) => setAdmitForm({ ...admitForm, doctor: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none"
              >
                <option>Dr. O.P. Nag</option>
                <option>Dr. Suman Nag</option>
              </select>
              <button
                type="button"
                onClick={handleAdmitPatient}
                className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold rounded-xl px-4 py-2.5 transition"
              >
                Confirm Admission
              </button>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900">In-Patient Admissions</h3>
                <p className="text-xs text-slate-400">Showing {filteredAdmissions.length} of {hms.admissions.length} records</p>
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
                      <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                        No in-patient admissions recorded yet. Click <strong>Admit Patient</strong> above to add one.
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
                        <td className="px-4 py-3.5 text-slate-700">{a.admittedOn}</td>
                        <td className="px-4 py-3.5">
                          <select
                            value={a.status}
                            onChange={(e) => updateAdmissionStatusInStore(a.id, e.target.value as AdmStatus)}
                            className={`text-xs font-bold px-3 py-1 rounded-full border-0 outline-none cursor-pointer ${ADM_STATUS[a.status].cls}`}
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
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 max-w-2xl">
          <h3 className="font-bold text-slate-900">Clinic Information</h3>
          {settingsSaved && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-700 font-medium">
              Clinic settings saved successfully.
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Hospital Name</label>
              <input
                value={settingsForm.hospitalName}
                onChange={(e) => setSettingsForm({ ...settingsForm, hospitalName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email (optional)</label>
              <input
                type="email"
                value={settingsForm.email}
                onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                placeholder="hospital@domain.com"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Phone 1</label>
              <input
                value={settingsForm.phone1}
                onChange={(e) => setSettingsForm({ ...settingsForm, phone1: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Phone 2</label>
              <input
                value={settingsForm.phone2}
                onChange={(e) => setSettingsForm({ ...settingsForm, phone2: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <label className="text-sm text-slate-600">
              <input
                type="checkbox"
                checked={settingsForm.emergency24x7}
                onChange={(e) => setSettingsForm({ ...settingsForm, emergency24x7: e.target.checked })}
                className="mr-2"
              />{' '}
              24×7 Emergency flag
            </label>
            <button
              type="button"
              onClick={handleSaveSettings}
              className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold px-5 py-2.5 rounded-lg"
            >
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
            <p className="text-xs text-slate-500 mb-4">Send announcements to the Patient Portal notice banner.</p>

            {broadcastSuccess && (
              <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-3">
                <CheckCircleIcon size={16} className="text-emerald-600" />
                <p className="text-xs text-emerald-700">{broadcastSuccess}</p>
              </div>
            )}

            <textarea
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              placeholder="Enter broadcast message (e.g., OPD timing update, specialist camp notice)..."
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
            {hms.broadcasts.length === 0 ? (
              <p className="text-xs text-slate-400">No broadcasts sent yet.</p>
            ) : (
              <div className="space-y-3 text-sm">
                {hms.broadcasts.map((bc) => (
                  <div key={bc.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                    <p className="font-bold text-slate-900 text-xs">{bc.sender} · {bc.sentAt}</p>
                    <p className="text-sm text-slate-700 mt-1">{bc.message}</p>
                  </div>
                ))}
              </div>
            )}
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
                    <Image src={img.url} alt={img.caption} fill className="object-cover" />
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
                {galleryFile && <span className="text-xs text-slate-600">{galleryFile.name}</span>}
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h3 className="font-bold text-slate-900">Departments ({hms.departments.length})</h3>
              <div className="flex gap-2">
                <input
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  placeholder="New department name…"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddDepartment}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg shrink-0"
                >
                  + Add Department
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {hms.departments.map((d) => (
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
                <p className="text-slate-700">Dr. O.P. Nag · General Medicine · ₹300</p>
                <p className="text-slate-700">Dr. Suman Nag · Gynaecology · ₹500</p>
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
                  <input value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Enter full name or bed ID" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Department / Ward / Notes</label>
                  <input value={regMeta} onChange={(e) => setRegMeta(e.target.value)} placeholder="e.g. Gynaecology or Ward A" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Password (Staff Login)</label>
                  <input value={regPassword} onChange={(e) => setRegPassword(e.target.value)} placeholder="Set login password" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Photo (optional)</label>
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                      {regPhoto ? (
                        <Image src={regPhoto} alt="preview" fill className="object-cover" />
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
                  <PlusIcon size={14} /> Add Entry
                </button>
                <p className="text-[11px] text-slate-400">
                  Assigned ID: <span className="font-mono">{makeUniqueId(regRole, registry)}</span>. Mark verified below to enable login.
                </p>
              </div>
            </div>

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
                      <div className="relative w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                        {e.photo ? (
                          <Image src={e.photo} alt={e.name} fill className="object-cover" />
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
                      <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                        {e.role === 'pharmacist' && (
                          <button
                            onClick={() => toggleStockManager(e.id)}
                            title="Grant or revoke permission to add and restock pharmacy inventory"
                            className={`text-xs font-bold px-3 py-1.5 rounded-full transition flex items-center gap-1 ${
                              e.canManageStock
                                ? 'bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100'
                                : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                            }`}
                          >
                            {e.canManageStock ? 'Stock Manager: On' : 'Allow Stock'}
                          </button>
                        )}
                        {(e.role === 'nurse' ||
                          e.role === 'receptionist' ||
                          e.role === 'pharmacist') &&
                          lockedDevices[e.id.toUpperCase()] && (
                            <button
                              onClick={() => void resetDeviceLock(e.id)}
                              title="Unlock this staff ID so it can sign in on a new device"
                              className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition"
                            >
                              Reset Device Lock
                            </button>
                          )}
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
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Pharmacy Stock Entry Log</h3>
                <p className="text-xs text-slate-500">Tracks every medicine addition and restock made by authorized pharmacists.</p>
              </div>
              <span className="text-xs font-bold text-slate-500">{hms.stockEntries.length} entries</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Entry Date & Time</th>
                    <th className="px-4 py-3">Medicine</th>
                    <th className="px-4 py-3">Batch</th>
                    <th className="px-4 py-3">Qty Added</th>
                    <th className="px-4 py-3">Price / Unit</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Entered By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {hms.stockEntries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                        No stock entries recorded yet. Enable a pharmacist as Stock Manager above so they can add or restock medicines.
                      </td>
                    </tr>
                  ) : (
                    hms.stockEntries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          <span className="font-semibold text-slate-900">{entry.entryDate}</span> · {entry.entryTime}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900">{entry.medicine}</td>
                        <td className="px-4 py-3 font-mono text-slate-500">{entry.batch || '—'}</td>
                        <td className="px-4 py-3 font-bold text-emerald-700">+{entry.quantityAdded}</td>
                        <td className="px-4 py-3 text-slate-700">₹{entry.pricePerUnit}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase border ${
                            entry.type === 'new'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-teal-50 text-teal-700 border-teal-200'
                          }`}>
                            {entry.type === 'new' ? 'New Stock' : 'Restock'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          <span className="font-semibold">{entry.enteredByName}</span>{' '}
                          <span className="font-mono text-slate-400">({entry.enteredByStaffId})</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {registryMsg && <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5">{registryMsg}</p>}
        </div>
      )}

      {tab === 'audit' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <h3 className="font-bold text-slate-900">Audit Log (live)</h3>
            <input
              value={auditFilter}
              onChange={(e) => setAuditFilter(e.target.value)}
              placeholder="Filter action, actor, or record…"
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs outline-none"
            />
          </div>
          <div className="divide-y divide-slate-100">
            {filteredAuditLogs.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-400">
                No audit events yet. Actions across Patient, Reception, Doctor, Lab, Pharmacy, and Admin will log here automatically.
              </div>
            ) : (
              filteredAuditLogs.map((a, idx) => (
                <div key={`${a.record}-${a.ts}-${idx}`} className="px-5 py-3 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs text-slate-400 w-32 shrink-0">{a.ts}</span>
                    <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded shrink-0">{a.action}</span>
                    <span className="text-slate-600 truncate">{a.record}</span>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0 ml-2">{a.actor}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </StaffShell>
  )
}
