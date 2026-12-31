'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import StaffShell, { StatCard } from '@/components/StaffShell'
import {
  UserCheckIcon,
  PillIcon,
  CheckCircleIcon,
  FileTextIcon,
  UltrasoundIcon,
  ActivityIcon,
  HeartPulseIcon,
  StethoscopeIcon,
  PlusIcon,
  TrashIcon,
  SearchIcon,
  DownloadIcon,
  PhoneCallIcon,
  ShieldCheckIcon,
} from '@/components/icons/MedicalIcons'
import { MEDICINE_LIBRARY, MEDICINE_CATEGORIES, type Medicine } from '@/lib/medicineLibrary'
import {
  useHmsState,
  useActiveSession,
  updateAppointmentStatusInStore,
  releaseConsultationInStore,
} from '@/lib/hms-store'
import PrintablePrescription, { type PrintablePrescriptionData } from '@/components/PrintablePrescription'
import AdmissionsPanel from '@/components/AdmissionsPanel'

interface DoctorProfile {
  id: string
  slug: 'op-nag' | 'suman-nag'
  name: string
  degrees: string
  specialty: string
  regNo: string
  stampName: string
  stampSpecialty: string
  photo: string
  queueHref: string
  meshClass: string
  focusAreas: string[]
}

const VERIFIED_DOCTORS: DoctorProfile[] = [
  {
    id: 'DOC-002',
    slug: 'op-nag',
    name: 'Dr. O.P. Nag',
    degrees: 'MBBS (Pt. JNM Medical College Raipur) · MD Medicine (SMS Medical Jaipur Rajasthan)',
    specialty: 'General Medicine',
    regNo: 'CGMC 5284/2014',
    stampName: 'DR. OM PRAKASH NAG',
    stampSpecialty: 'MEDICINE SPECIALIST',
    photo: '/doctors/doctor-b.png',
    queueHref: '/queue/op-nag',
    meshClass: 'card-mesh-cobalt',
    focusAreas: [
      'Asthma & Respiratory',
      'Blood Pressure',
      'Diabetes / Sugar',
      'Heart Attack',
      'Kidney Care',
      'Epilepsy & Paralysis',
    ],
  },
  {
    id: 'DOC-001',
    slug: 'suman-nag',
    name: 'Dr. Suman Nag',
    degrees: 'MBBS (Pt. JNM Medical College Raipur) · M.S. (Gynaecologist)',
    specialty: 'Gynaecologist',
    regNo: 'CGMC 7455/2017',
    stampName: 'DR. SUMAN NAG',
    stampSpecialty: 'GYNAECOLOGIST',
    photo: '/doctors/doctor-a.png',
    queueHref: '/queue/suman-nag',
    meshClass: 'card-mesh-coral',
    focusAreas: [
      'Obstetrics & Gynaecology',
      'Women’s Health',
      'Prenatal & Maternal Care',
    ],
  },
]

interface DoctorQueuePatient {
  token: number
  name: string
  age: number
  gender: string
  phone: string
  dept: string
  doctor: string
  vitals: { bp: string; pulse: string; temp: string; spo2: string }
  history: string
  status: 'waiting' | 'in_consultation' | 'completed'
  isPresent?: boolean
  callToken?: string
}

interface PrescriptionItem {
  id: string
  name: string
  dosage: string
  frequency: string
  duration: string
  instructions: string
}

interface OrderItem {
  id: string
  testName: string
  category: string
  requiresFormF: boolean
  price: number
}



const DIAGNOSTIC_CATALOG: OrderItem[] = [
  { id: 'd1', testName: 'Obstetric Ultrasound (Pelvis / Abdomen)', category: 'Radiology', requiresFormF: true, price: 650 },
  { id: 'd2', testName: '12-Lead Electrocardiogram (ECG)', category: 'Cardiology', requiresFormF: false, price: 300 },
  { id: 'd3', testName: 'Chest X-Ray PA View', category: 'Radiology', requiresFormF: false, price: 250 },
  { id: 'd4', testName: 'Glycated Hemoglobin (HbA1c)', category: 'Pathology', requiresFormF: false, price: 450 },
  { id: 'd5', testName: 'Complete Blood Count (CBC)', category: 'Pathology', requiresFormF: false, price: 200 },
  { id: 'd6', testName: 'Lipid Profile Complete', category: 'Pathology', requiresFormF: false, price: 600 },
  { id: 'd7', testName: '2D Echocardiography', category: 'Cardiology', requiresFormF: false, price: 1200 },
]

export default function DoctorPanel() {
  const hms = useHmsState()
  const { session } = useActiveSession()
  const [tab, setTab] = useState('queue')
  const [showAllOpd, setShowAllOpd] = useState(false)

  const doctorProfile: DoctorProfile = useMemo(() => {
    if (session?.id) {
      const byId = VERIFIED_DOCTORS.find((d) => d.id.toUpperCase() === session.id.toUpperCase())
      if (byId) return byId
    }
    if (session?.name) {
      const n = session.name.toLowerCase()
      const byName = VERIFIED_DOCTORS.find((d) => d.name.toLowerCase() === n || n.includes(d.slug.replace('-', ' ')))
      if (byName) return byName
    }
    return VERIFIED_DOCTORS[0]
  }, [session])

  const allQueue: DoctorQueuePatient[] = useMemo(
    () =>
      hms.appointments
        .filter((a) => a.status !== 'no_show' && a.status !== 'cancelled')
        .map((a) => ({
          token: a.token,
          name: a.name,
          age: a.age,
          gender: a.gender,
          phone: a.phone,
          dept: a.dept,
          doctor: a.doctor || '',
          vitals: {
            bp: a.vitals?.bp ?? '—',
            pulse: a.vitals?.pulse ? `${a.vitals.pulse} bpm` : '—',
            temp: a.vitals?.temp ? `${a.vitals.temp}°F` : '—',
            spo2: a.vitals?.spo2 ? `${a.vitals.spo2}%` : '—',
          },
          history: a.reason || a.vitals?.notes || 'OPD consultation visit.',
          status: a.status === 'with_doctor' ? 'in_consultation' : a.status === 'completed' ? 'completed' : 'waiting',
          isPresent: a.status === 'checked_in' || a.status === 'with_doctor',
          callToken: `CALL-${String(a.token).padStart(3, '0')}`,
        })),
    [hms.appointments],
  )

  const queue: DoctorQueuePatient[] = useMemo(() => {
    if (showAllOpd) return allQueue
    const target = doctorProfile.slug === 'suman-nag' ? 'suman' : 'o.p'
    return allQueue.filter((p) => !p.doctor || p.doctor.toLowerCase().includes(target))
  }, [allQueue, doctorProfile.slug, showAllOpd])
  const [activeToken, setActiveToken] = useState<number>(0)

  // Consultation state
  const [chiefComplaint, setChiefComplaint] = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const [clinicalNotes, setClinicalNotes] = useState('')
  const [followUpDate, setFollowUpDate] = useState('')
  const [patientAddress, setPatientAddress] = useState('')
  const [patientWeight, setPatientWeight] = useState('')
  const [examCns, setExamCns] = useState('')
  const [examCvs, setExamCvs] = useState('')
  const [examRs, setExamRs] = useState('')
  const [examPa, setExamPa] = useState('')
  const [patientAdvice, setPatientAdvice] = useState('')
  const [printData, setPrintData] = useState<PrintablePrescriptionData | null>(null)
  const [autoPrint, setAutoPrint] = useState(false)

  // Prescription Builder
  const [rxList, setRxList] = useState<PrescriptionItem[]>([])
  const [newRx, setNewRx] = useState({ name: '', dosage: '', frequency: 'OD (once daily)', duration: '7 days', instructions: 'After food' })

  // Medicine library picker state
  const [libSearch, setLibSearch] = useState('')
  const [libCategory, setLibCategory] = useState('All')

  const libraryResults = useMemo(() => {
    const q = libSearch.trim().toLowerCase()
    return MEDICINE_LIBRARY.filter((m) => {
      const matchesCat = libCategory === 'All' || m.category === libCategory
      const matchesQ = !q || m.name.toLowerCase().includes(q)
      return matchesCat && matchesQ
    })
  }, [libSearch, libCategory])

  const pickFromLibrary = (med: Medicine) => {
    setNewRx({
      name: med.name,
      dosage: med.defaultDosage,
      frequency: med.defaultFrequency,
      duration: med.defaultDuration,
      instructions: 'After food',
    })
    setLibSearch('')
  }

  // Live pharmacy stock lookup for doctor medicine selection
  const findPharmacyStock = (medName: string) => {
    const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()
    const key = clean(medName)
    if (!key) return null
    const skipPrefixes = new Set(['tab', 'tabs', 'tablet', 'cap', 'caps', 'capsule', 'syp', 'syrup', 'inj', 'injection', 'drp', 'drop', 'drops', 'oint', 'crm', 'cream', 'gel', 'iv'])
    const keyTokens = key.split(' ').filter((w) => w.length >= 3 && !skipPrefixes.has(w))
    const primaryWord = keyTokens[0] || ''

    const matched = hms.pharmacyStock.filter((s) => {
      const sKey = clean(s.medicine)
      if (!sKey) return false
      if (sKey === key || sKey.includes(key) || key.includes(sKey)) return true
      if (primaryWord && primaryWord.length >= 4 && sKey.includes(primaryWord)) return true
      return false
    })

    if (matched.length === 0) return { found: false as const, totalQty: 0, status: 'out' as const, batches: [] }
    const totalQty = matched.reduce((sum, s) => sum + s.stock, 0)
    const minReorder = Math.max(...matched.map((s) => s.reorderPoint || 20))
    const status: 'in_stock' | 'low_stock' | 'critical' | 'out' =
      totalQty <= 0 ? 'out' : totalQty <= minReorder * 0.5 ? 'critical' : totalQty <= minReorder ? 'low_stock' : 'in_stock'
    return { found: true as const, totalQty, status, batches: matched }
  }

  const selectedMedStock = useMemo(
    () => (newRx.name.trim() ? findPharmacyStock(newRx.name) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [newRx.name, hms.pharmacyStock],
  )

  // Diagnostic Orders state
  const [selectedOrders, setSelectedOrders] = useState<string[]>(['d2', 'd6'])
  const [savedSuccess, setSavedSuccess] = useState<string | null>(null)

  const activeQueue = useMemo(() => queue.filter((p) => p.status !== 'completed'), [queue])
  const completedQueue = useMemo(() => queue.filter((p) => p.status === 'completed'), [queue])

  const activePatient = useMemo(
    () => activeQueue.find((p) => p.token === activeToken) || queue.find((p) => p.token === activeToken) || activeQueue[0],
    [activeQueue, queue, activeToken],
  )

  const stats = useMemo(() => ({
    inQueue: queue.filter((p) => p.status === 'waiting').length,
    inConsult: queue.filter((p) => p.status === 'in_consultation').length,
    seenToday: completedQueue.length,
    prescriptionsSent: hms.prescriptions.length,
  }), [queue, completedQueue.length, hms.prescriptions.length])

  const startConsultation = (token: number) => {
    setActiveToken(token)
    updateAppointmentStatusInStore(token, 'with_doctor', 'doctor')
    setTab('consultation')
  }

  const dispatchOrdersAndComplete = (advanceNext: boolean) => {
    if (!activePatient) return
    const orderedTests = DIAGNOSTIC_CATALOG.filter((d) => selectedOrders.includes(d.id)).map((d) => ({
      testName: d.testName,
      category: (d.category as 'Radiology' | 'Pathology' | 'Cardiology') || 'Pathology',
      requiresFormF: d.requiresFormF,
      price: d.price,
    }))
    releaseConsultationInStore({
      token: activePatient.token,
      patientName: activePatient.name,
      patientPhone: activePatient.phone,
      doctorName: doctorProfile.name,
      diagnosis,
      notes: clinicalNotes,
      rxItems: rxList.map((r) => ({
        name: r.name,
        dosage: r.dosage,
        frequency: r.frequency,
        duration: r.duration,
      })),
      labOrders: orderedTests,
    })
    setSavedSuccess(
      `Consultation completed for Token #${activePatient.token} (${activePatient.name}). Moved to Completed.`,
    )
    setRxList([])
    setSelectedOrders([])
    const next = activeQueue.find((p) => p.status === 'waiting' && p.token !== activePatient.token)
    if (next) {
      setActiveToken(next.token)
      if (advanceNext) {
        updateAppointmentStatusInStore(next.token, 'with_doctor', 'doctor')
        setTab('queue')
      }
    } else {
      setActiveToken(0)
      if (advanceNext) {
        setTab('queue')
      }
    }
  }

  const finishConsultation = () => dispatchOrdersAndComplete(false)

  const releaseVisit = () => dispatchOrdersAndComplete(true)

  const addPrescriptionItem = () => {
    if (!newRx.name) return
    setRxList((prev) => [
      ...prev,
      { id: `rx-${Date.now()}`, name: newRx.name, dosage: newRx.dosage || '1 tab', frequency: newRx.frequency, duration: newRx.duration, instructions: newRx.instructions },
    ])
    setNewRx({ name: '', dosage: '', frequency: 'OD (once daily)', duration: '7 days', instructions: 'After food' })
  }

  const removePrescriptionItem = (id: string) => {
    setRxList((prev) => prev.filter((item) => item.id !== id))
  }

  const buildPrintData = (): PrintablePrescriptionData | null => {
    if (!activePatient) return null
    const now = new Date()
    const formattedDate = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getFullYear()).slice(-2)}`
    return {
      patientName: activePatient.name,
      age: activePatient.age,
      sex: activePatient.gender,
      date: formattedDate,
      address: patientAddress,
      weight: patientWeight,
      pulse: activePatient.vitals.pulse === '—' ? '' : activePatient.vitals.pulse,
      bp: activePatient.vitals.bp === '—' ? '' : activePatient.vitals.bp,
      spo2: activePatient.vitals.spo2 === '—' ? '' : activePatient.vitals.spo2,
      temp: activePatient.vitals.temp === '—' ? '' : activePatient.vitals.temp,
      cns: examCns,
      cvs: examCvs,
      rs: examRs,
      pa: examPa,
      advice: patientAdvice,
      chiefComplaint: chiefComplaint || activePatient.history,
      diagnosis,
      clinicalNotes,
      followUpDate,
      rxList: [...rxList],
      labOrders: DIAGNOSTIC_CATALOG.filter((d) => selectedOrders.includes(d.id)).map((d) => d.testName),
      doctor: {
        name: doctorProfile.name,
        stampName: doctorProfile.stampName,
        stampSpecialty: doctorProfile.stampSpecialty,
        regNo: doctorProfile.regNo,
      },
    }
  }

  const openPrintPreview = (shouldAutoPrint = false) => {
    const snap = buildPrintData()
    if (!snap) return
    setAutoPrint(shouldAutoPrint)
    setPrintData(snap)
  }

  const submitAndPrint = () => {
    const snap = buildPrintData()
    if (!snap) return
    setAutoPrint(true)
    setPrintData(snap)
    dispatchOrdersAndComplete(false)
  }

  const downloadPrescription = () => {
    if (!activePatient || rxList.length === 0) return
    const lines = [
      'JEEVAN HOSPITAL, KONDAGAON',
      'E-Prescription',
      '================================',
      `Doctor:  ${doctorProfile.name} (${doctorProfile.specialty})`,
      `Degrees: ${doctorProfile.degrees}`,
      `Patient: ${activePatient.name} (Token #${activePatient.token})`,
      `Date:    ${new Date().toISOString().slice(0, 10)}`,
      '',
      'MEDICINES:',
      ...rxList.map((r) => `  • ${r.name} ${r.dosage} — ${r.frequency}, ${r.duration} (${r.instructions})`),
      '',
      `DIAGNOSIS: ${diagnosis}`,
      '',
      '================================',
      'Jeevan Hospital, Kondagaon, Chhattisgarh',
      'Ph: 7974503182 · 9509643085',
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `JeevanHospital_Prescription_Token${activePatient.token}_${activePatient.name.replace(/\s/g, '_')}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const toggleOrder = (id: string) => {
    setSelectedOrders((prev) => (prev.includes(id) ? prev.filter((o) => o !== id) : [...prev, id]))
  }

  const tabs = [
    { id: 'queue', label: 'Profile & Queue' },
    { id: 'present', label: 'Who is Present' },
    { id: 'consultation', label: 'Consultation EMR' },
    { id: 'prescription', label: 'E-Prescription Builder' },
    { id: 'admissions', label: 'IPD Admissions' },
    { id: 'orders', label: 'Diagnostic Orders' },
  ]

  const presentStaff = queue.filter(p => p.isPresent)
  const absentStaff = queue.filter(p => !p.isPresent)

  const callPatient = (token: number, callToken: string) => {
    // Simulate calling patient - in production would trigger SMS/notification
    alert(`Calling patient at token #${token}!`)
  }

  return (
    <StaffShell
      role="doctor"
      roleLabel="Doctor EMR"
      title="Doctor Consultation Portal"
      subtitle="Doctor profile, live patient queue, EMR notes, e-prescription builder & diagnostic ordering."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {savedSuccess && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CheckCircleIcon size={20} className="text-emerald-600 shrink-0" />
            <p className="text-sm font-bold text-emerald-900">{savedSuccess}</p>
          </div>
          <button onClick={() => setSavedSuccess(null)} className="text-xs font-bold text-emerald-700 hover:text-emerald-900">Dismiss</button>
        </div>
      )}

      {tab === 'queue' && (
        <div className="space-y-6">
          {/* 1. Doctor Profile Section */}
          <section className={`${doctorProfile.meshClass} rounded-3xl p-5 sm:p-7 text-white shadow-lg border border-white/15`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-white/15 backdrop-blur-md border border-white/25 shrink-0 shadow-md">
                  <Image
                    src={doctorProfile.photo}
                    alt={doctorProfile.name}
                    fill
                    sizes="112px"
                    className="object-cover object-top"
                  />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/20 backdrop-blur-md border border-white/25 px-2.5 py-0.5 rounded-full">
                      <ShieldCheckIcon size={12} /> {doctorProfile.id}
                    </span>
                    <span className="text-[11px] font-semibold bg-black/15 border border-white/15 px-2.5 py-0.5 rounded-full">
                      {doctorProfile.specialty}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{doctorProfile.name}</h2>
                  <p className="text-sm text-white/90 font-medium mt-1">{doctorProfile.degrees}</p>
                  <p className="text-xs text-white/80 mt-1">
                    Jeevan Hospital, Kondagaon, Chhattisgarh · Helpline: 797450 3182 · 950964 3085
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {doctorProfile.focusAreas.map((area) => (
                      <span
                        key={area}
                        className="text-[11px] font-semibold bg-white/15 border border-white/20 px-2.5 py-0.5 rounded-full"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex sm:flex-col items-stretch sm:items-end gap-2.5 shrink-0">
                <Link
                  href={doctorProfile.queueHref}
                  className="inline-flex items-center justify-center gap-2 bg-white text-slate-900 hover:bg-slate-100 font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition"
                >
                  Open Live TV Queue →
                </Link>
                <Link
                  href="/queue"
                  className="inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 border border-white/25 text-white font-semibold text-xs px-4 py-2 rounded-xl transition"
                >
                  Dual-Doctor Board
                </Link>
              </div>
            </div>
          </section>

          {/* 2. Patients in Queue */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Waiting in Queue" value={stats.inQueue} accent="teal" />
            <StatCard label="Currently Seeing" value={stats.inConsult} accent="blue" />
            <StatCard label="Patients Seen Today" value={stats.seenToday} />
            <StatCard label="E-Prescriptions Issued" value={stats.prescriptionsSent} />
          </div>

          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900">
                  Patients in Queue — {doctorProfile.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {doctorProfile.specialty} · {activeQueue.length} active {activeQueue.length === 1 ? 'patient' : 'patients'} waiting / in consultation
                </p>
              </div>
              <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/70 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setShowAllOpd(false)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    !showAllOpd ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  My Queue
                </button>
                <button
                  type="button"
                  onClick={() => setShowAllOpd(true)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    showAllOpd ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  All OPD
                </button>
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {activeQueue.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <StethoscopeIcon size={28} className="text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">No active patients in queue</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Appointments waiting for {doctorProfile.name} will appear here automatically.
                  </p>
                </div>
              ) : (
                activeQueue.map((p) => (
                  <div key={p.token} className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${p.token === activeToken ? 'bg-teal-50/50' : 'hover:bg-slate-50'}`}>
                    <div className="flex items-center gap-4">
                      <span className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg ${
                        p.status === 'in_consultation' ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-900 text-white'
                      }`}>
                        #{p.token}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold text-slate-900 text-base">{p.name}</p>
                          <span className="text-xs text-slate-500">({p.age} yrs · {p.gender})</span>
                          {p.status === 'in_consultation' && (
                            <span className="text-[10px] font-black uppercase tracking-wider bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full">
                              Active Consultation
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{p.history}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] font-semibold text-slate-600">
                          <span>BP: <strong className="text-slate-900">{p.vitals.bp}</strong></span>
                          <span>Pulse: <strong className="text-slate-900">{p.vitals.pulse}</strong></span>
                          <span>SpO2: <strong className="text-slate-900">{p.vitals.spo2}</strong></span>
                          <span>Temp: <strong className="text-slate-900">{p.vitals.temp}</strong></span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => startConsultation(p.token)}
                        className={`text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 transition ${
                          p.token === activeToken ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-900 hover:bg-slate-800 text-white'
                        }`}
                      >
                        <StethoscopeIcon size={14} /> Open EMR Notes
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* 3. Completed Patients */}
          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircleIcon size={16} className="text-emerald-600" />
                  Completed Patients
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {completedQueue.length} {completedQueue.length === 1 ? 'patient' : 'patients'} finished consultation today
                </p>
              </div>
              <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full">
                {completedQueue.length} Completed
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {completedQueue.length === 0 ? (
                <div className="px-5 py-8 text-center text-xs text-slate-400">
                  No completed consultations yet today.
                </div>
              ) : (
                completedQueue.map((p) => (
                  <div key={p.token} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-emerald-50/20 hover:bg-emerald-50/40 transition">
                    <div className="flex items-center gap-3.5">
                      <span className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-sm shrink-0">
                        #{p.token}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold text-slate-900 text-sm">{p.name}</p>
                          <span className="text-xs text-slate-500">({p.age} yrs · {p.gender})</span>
                          <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                            Completed
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{p.history}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveToken(p.token)
                        setTab('consultation')
                      }}
                      className="text-xs font-bold px-3.5 py-2 rounded-xl border border-slate-300 hover:border-slate-500 text-slate-700 self-start sm:self-auto transition"
                    >
                      View Notes
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {tab === 'consultation' && !activePatient && (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-xs">
          <StethoscopeIcon size={32} className="text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900">No active patient selected</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            There are currently no patients in {doctorProfile.name}&apos;s queue. Return to Profile &amp; Queue to select a patient once booked.
          </p>
          <button
            type="button"
            onClick={() => setTab('queue')}
            className="mt-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
          >
            Back to Profile &amp; Queue
          </button>
        </div>
      )}

      {tab === 'consultation' && activePatient && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Vitals Banner */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <ActivityIcon size={16} className="text-teal-600" /> Triage Vitals Record
                </h3>
                <span className="text-xs text-slate-400">Recorded by Reception Triage Desk</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <p className="text-xs text-slate-500 font-semibold">Blood Pressure</p>
                  <p className="font-black text-slate-900 text-base">{activePatient.vitals.bp} <span className="text-xs font-normal text-slate-400">mmHg</span></p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <p className="text-xs text-slate-500 font-semibold">Heart Rate</p>
                  <p className="font-black text-slate-900 text-base">{activePatient.vitals.pulse}</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <p className="text-xs text-slate-500 font-semibold">Oxygen SpO2</p>
                  <p className="font-black text-slate-900 text-base">{activePatient.vitals.spo2}</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <p className="text-xs text-slate-500 font-semibold">Temperature</p>
                  <p className="font-black text-slate-900 text-base">{activePatient.vitals.temp}</p>
                </div>
              </div>
            </div>

            {/* Clinical Examination & Notes */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Chief Complaints & Present Illness (मुख्य शिकायतें)
                </label>
                <textarea
                  rows={3}
                  value={chiefComplaint}
                  onChange={(e) => setChiefComplaint(e.target.value)}
                  placeholder="Record symptoms, duration, and patient history..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 focus:border-lime-500 outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Primary Diagnosis & Clinical Impressions (रोग निदान)
                </label>
                <input
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="ICD-10 / Clinical diagnosis"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 focus:border-lime-500 outline-none font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Physical Examination & Treatment Advice (जांच एवं सलाह)
                </label>
                <textarea
                  rows={3}
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  placeholder="Systemic examination findings, advice & lifestyle instructions..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 focus:border-lime-500 outline-none resize-none"
                />
              </div>
            </div>
          </div>

          {/* Patient Overview Side Card */}
          <div className="space-y-4">
            <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-md">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-[10px] font-black uppercase tracking-widest text-teal-400 bg-teal-500/10 border border-teal-500/30 px-2.5 py-1 rounded-full">
                  Token #{activePatient.token}
                </span>
                <span className="text-xs text-slate-400">{activePatient.dept}</span>
              </div>
              <div className="mt-4">
                <h4 className="text-xl font-bold">{activePatient.name}</h4>
                <p className="text-slate-400 text-xs mt-0.5">{activePatient.age} Yrs · {activePatient.gender} · {activePatient.phone}</p>
              </div>
              <div className="mt-4 bg-slate-800/80 rounded-xl p-3 border border-slate-700/50">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Chief History</p>
                <p className="text-xs text-slate-200 mt-1 leading-relaxed">{activePatient.history}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Schedule Follow-up Date</label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none focus:ring-2 focus:ring-lime-500"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={finishConsultation}
              className="w-full bg-lime-500 hover:bg-lime-600 text-slate-950 font-bold py-3.5 rounded-xl shadow-md flex items-center justify-center gap-2 transition"
            >
              <CheckCircleIcon size={18} /> Complete Consultation & Sign EMR
            </button>
          </div>
        </div>
      )}

      {tab === 'prescription' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-3 text-base flex items-center gap-2">
              <PillIcon size={18} className="text-teal-600" />{' '}
              {activePatient
                ? `Prescribe Medicines for Token #${activePatient.token} (${activePatient.name})`
                : 'Prescribe Medicines (No active patient selected)'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <input
                type="text"
                placeholder="Medicine Name (e.g. Tab. Paracetamol)"
                value={newRx.name}
                onChange={(e) => setNewRx({ ...newRx, name: e.target.value })}
                className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 outline-none"
              />
              <input
                type="text"
                placeholder="Dosage (e.g. 500mg)"
                value={newRx.dosage}
                onChange={(e) => setNewRx({ ...newRx, dosage: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 outline-none"
              />
              <select
                value={newRx.frequency}
                onChange={(e) => setNewRx({ ...newRx, frequency: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none"
              >
                <option>OD (once daily / दिन में एक बार)</option>
                <option>BID (twice daily / दिन में दो बार)</option>
                <option>TID (thrice daily / दिन में तीन बार)</option>
                <option>QID (four times daily)</option>
                <option>SOS (as needed / आवश्यकता अनुसार)</option>
              </select>
              <input
                type="text"
                placeholder="Duration (e.g. 5 days)"
                value={newRx.duration}
                onChange={(e) => setNewRx({ ...newRx, duration: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 outline-none"
              />
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <input
                type="text"
                placeholder="Instructions (e.g. After meals with warm water)"
                value={newRx.instructions}
                onChange={(e) => setNewRx({ ...newRx, instructions: e.target.value })}
                className="flex-1 px-4 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-lime-500 outline-none"
              />
              <button
                onClick={addPrescriptionItem}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition shrink-0"
              >
                <PlusIcon size={14} /> Add Medicine
              </button>
            </div>
            {selectedMedStock && (
              <div
                className={`mt-3 rounded-xl px-3.5 py-2 text-xs flex flex-wrap items-center justify-between gap-2 border ${
                  !selectedMedStock.found || selectedMedStock.status === 'out'
                    ? 'bg-slate-50 border-slate-200 text-slate-600'
                    : selectedMedStock.status === 'critical'
                      ? 'bg-red-50 border-red-200 text-red-700'
                      : selectedMedStock.status === 'low_stock'
                        ? 'bg-amber-50 border-amber-200 text-amber-800'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}
              >
                <span className="font-semibold">
                  {!selectedMedStock.found
                    ? `Pharmacy Stock: "${newRx.name}" is not listed in current pharmacy inventory.`
                    : selectedMedStock.status === 'out'
                      ? `Pharmacy Stock: Out of Stock (0 units)`
                      : `Pharmacy Stock: ${selectedMedStock.totalQty} units available (${
                          selectedMedStock.status === 'in_stock'
                            ? 'In Stock'
                            : selectedMedStock.status === 'low_stock'
                              ? 'Low Stock'
                              : 'Critical Stock'
                        })`}
                </span>
                {selectedMedStock.found && selectedMedStock.batches.length > 0 && (
                  <span className="text-[11px] font-mono opacity-80">
                    Batch {selectedMedStock.batches[0].batch}
                    {selectedMedStock.batches[0].expiry && selectedMedStock.batches[0].expiry !== '—'
                      ? ` · Exp ${selectedMedStock.batches[0].expiry}`
                      : ''}
                    {selectedMedStock.batches.length > 1 ? ` (+${selectedMedStock.batches.length - 1} more)` : ''}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="bg-white border border-teal-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 bg-teal-50 border-b border-teal-100">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <SearchIcon size={16} className="text-teal-600" />
                Medicine Library
                <span className="text-xs font-semibold text-slate-500">({libraryResults.length} of {MEDICINE_LIBRARY.length})</span>
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">Click any medicine to auto-fill dosage, frequency and duration in the form above. Live pharmacy stock is shown beside each medicine.</p>
              <div className="mt-3 flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <SearchIcon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search medicines (e.g. Paracetamol)…"
                    value={libSearch}
                    onChange={(e) => setLibSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-lime-500 outline-none"
                  />
                </div>
                <select
                  value={libCategory}
                  onChange={(e) => setLibCategory(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none"
                >
                  <option value="All">All Categories</option>
                  {MEDICINE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
              {libraryResults.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-slate-500">No medicines match "{libSearch}" in this category.</div>
              ) : (
                libraryResults.map((med) => {
                  const stockInfo = findPharmacyStock(med.name)
                  return (
                    <button
                      key={med.name}
                      onClick={() => pickFromLibrary(med)}
                      className="w-full px-5 py-3 flex items-center justify-between gap-3 hover:bg-teal-50 text-left transition group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <PillIcon size={18} className="text-teal-600 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 text-sm truncate">{med.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5 truncate">
                            {med.category} · ₹{med.pricePerUnit}/unit · Default: {med.defaultDosage}, {med.defaultFrequency}, {med.defaultDuration}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {stockInfo && stockInfo.found ? (
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                              stockInfo.status === 'in_stock'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : stockInfo.status === 'low_stock'
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : 'bg-red-50 text-red-700 border-red-200'
                            }`}
                          >
                            {stockInfo.totalQty > 0 ? `${stockInfo.totalQty} in stock` : 'Out of stock'}
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border bg-slate-50 text-slate-500 border-slate-200">
                            Not in stock
                          </span>
                        )}
                        <span className="text-xs font-bold text-teal-600 group-hover:underline shrink-0">Select</span>
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h4 className="font-bold text-slate-900 text-sm">Active E-Prescription Medication List</h4>
              <span className="text-xs text-slate-400">{rxList.length} items added</span>
            </div>
            <div className="divide-y divide-slate-100">
              {rxList.map((item) => {
                const stockInfo = findPharmacyStock(item.name)
                return (
                  <div key={item.id} className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-slate-900 text-sm">
                          {item.name} <span className="text-slate-500 font-semibold">({item.dosage})</span>
                        </p>
                        {stockInfo && stockInfo.found ? (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              stockInfo.status === 'in_stock'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : stockInfo.status === 'low_stock'
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : 'bg-red-50 text-red-700 border-red-200'
                            }`}
                          >
                            {stockInfo.totalQty > 0 ? `${stockInfo.totalQty} in stock` : 'Out of stock'}
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-slate-50 text-slate-500 border-slate-200">
                            Not in pharmacy stock
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {item.frequency} · Duration: {item.duration} · Instructions: {item.instructions}
                      </p>
                    </div>
                    <button
                      onClick={() => removePrescriptionItem(item.id)}
                      className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition"
                    >
                      <TrashIcon size={16} />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h4 className="font-bold text-slate-900 text-sm mb-3">
              Letterhead Clinical Details <span className="text-xs font-normal text-slate-400">(Printed on Jeevan Hospital Pad)</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Address (e.g. Kondagaon)"
                value={patientAddress}
                onChange={(e) => setPatientAddress(e.target.value)}
                className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 outline-none"
              />
              <input
                type="text"
                placeholder="Weight (e.g. 62 kg)"
                value={patientWeight}
                onChange={(e) => setPatientWeight(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 outline-none"
              />
              <input
                type="text"
                placeholder="CNS (e.g. NAD)"
                value={examCns}
                onChange={(e) => setExamCns(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 outline-none"
              />
              <input
                type="text"
                placeholder="CVS (e.g. NAD)"
                value={examCvs}
                onChange={(e) => setExamCvs(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 outline-none"
              />
              <input
                type="text"
                placeholder="R/S (e.g. NAD)"
                value={examRs}
                onChange={(e) => setExamRs(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 outline-none"
              />
              <input
                type="text"
                placeholder="PA (e.g. Soft)"
                value={examPa}
                onChange={(e) => setExamPa(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 outline-none"
              />
              <input
                type="text"
                placeholder="Advice (e.g. Rest, plenty of fluids)"
                value={patientAdvice}
                onChange={(e) => setPatientAdvice(e.target.value)}
                className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>
          </div>

          {/* Diagnostic Orders / Investigations (submitted together with Rx) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <UltrasoundIcon size={16} className="text-teal-600" />
                  Diagnostic Tests / Investigations
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select tests to print on the prescription pad and send directly to the Lab portal on submit.
                </p>
              </div>
              <span className="text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full self-start sm:self-auto">
                {selectedOrders.length} selected
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {DIAGNOSTIC_CATALOG.map((item) => {
                const isSelected = selectedOrders.includes(item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleOrder(item.id)}
                    className={`text-left border rounded-xl px-3.5 py-2.5 transition flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-teal-50 border-teal-500 ring-1 ring-teal-500/20'
                        : 'bg-slate-50/50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{item.testName}</p>
                      <p className="text-[11px] text-slate-500">
                        {item.category}{item.requiresFormF ? ' · Form F required' : ''}
                      </p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      isSelected ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {isSelected ? 'Added' : '+ Add'}
                    </span>
                  </button>
                )
              })}
            </div>

            {selectedOrders.includes('d1') && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 text-[11px] text-amber-900">
                <strong>PC&amp;PNDT Notice:</strong> Ordering Obstetric Ultrasound / Sonography requires mandatory Form F declaration prior to lab execution.
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => openPrintPreview(false)}
              disabled={!activePatient}
              className="w-full bg-white hover:bg-slate-50 border-2 border-[#28487a] disabled:opacity-40 disabled:cursor-not-allowed text-[#28487a] font-bold text-sm py-4 rounded-2xl flex items-center justify-center gap-2 transition shadow-xs"
            >
              <FileTextIcon size={16} /> Preview / Print Letterhead
            </button>
            <button
              type="button"
              onClick={submitAndPrint}
              disabled={!activePatient || (rxList.length === 0 && selectedOrders.length === 0)}
              className="w-full bg-[#28487a] hover:bg-[#1d365c] disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm py-4 rounded-2xl flex items-center justify-center gap-2 transition shadow-sm"
            >
              <CheckCircleIcon size={16} /> Submit &amp; Print Prescription
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={downloadPrescription}
              disabled={!activePatient || rxList.length === 0}
              className="w-full bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-2 transition"
            >
              <DownloadIcon size={14} /> Download Text Copy (.txt)
            </button>
            <button
              type="button"
              onClick={releaseVisit}
              disabled={!activePatient || (rxList.length === 0 && selectedOrders.length === 0)}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-2 transition"
            >
              <UserCheckIcon size={14} /> Submit to Pharmacy/Lab &amp; Call Next
            </button>
          </div>
        </div>
      )}

      {tab === 'present' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <StatCard label="Present Today" value={presentStaff.length} accent="teal" />
            <StatCard label="Not Present" value={absentStaff.length} accent="blue" />
            <StatCard label="Total Active" value={queue.length} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircleIcon size={16} className="text-emerald-600" /> Present Staff
                </h3>
                <p className="text-xs text-slate-400">{presentStaff.length} staff currently present</p>
              </div>
              <div className="divide-y divide-slate-100">
                {presentStaff.length === 0 ? (
                  <div className="px-5 py-10 text-center text-sm text-slate-400">No staff marked as present today.</div>
                ) : (
                  presentStaff.map((p) => (
                    <div key={p.token} className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-sm">
                          {p.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.dept} · Token #{p.token}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => callPatient(p.token, p.callToken || '')}
                        className="p-2 text-teal-600 hover:bg-teal-50 rounded-full transition"
                        title="Call patient"
                      >
                        <PhoneCallIcon size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheckIcon size={16} className="text-slate-400" /> Not Present Staff
                </h3>
                <p className="text-xs text-slate-400">{absentStaff.length} staff not marked present</p>
              </div>
              <div className="divide-y divide-slate-100">
                {absentStaff.length === 0 ? (
                  <div className="px-5 py-10 text-center text-sm text-slate-400">All staff are marked as present.</div>
                ) : (
                  absentStaff.map((p) => (
                    <div key={p.token} className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-sm">
                          {p.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.dept} · Token #{p.token}</p>
                        </div>
                      </div>
                      <span className="text-xs text-slate-500 font-medium">Absent</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-5">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
            <UltrasoundIcon size={20} className="text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900">
              <p className="font-bold">PC&PNDT Statutory Gate Compliance Notice</p>
              <p className="mt-0.5 leading-relaxed">
                Under Section 4(3) of the PC&PNDT Act 1994, ordering an ultrasound/sonography requires mandatory Form F declaration by the prescribing clinician prior to lab execution.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {DIAGNOSTIC_CATALOG.map((item) => {
              const isSelected = selectedOrders.includes(item.id)
              return (
                <div
                  key={item.id}
                  onClick={() => toggleOrder(item.id)}
                  className={`cursor-pointer border rounded-2xl p-5 transition flex flex-col justify-between ${
                    isSelected ? 'bg-teal-50/70 border-teal-500 ring-2 ring-teal-500/20' : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-slate-900 text-sm">{item.testName}</p>
                      {item.requiresFormF && (
                        <span className="text-[10px] font-black uppercase tracking-wider bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full shrink-0">
                          Form F Gate
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{item.category}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="font-black text-slate-900 text-sm">₹{item.price}</span>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${isSelected ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      {isSelected ? 'Ordered' : '+ Select'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
      {tab === 'admissions' && (
        <AdmissionsPanel
          actor="doctor"
          defaultDoctor={doctorProfile.name}
          prefill={
            activePatient
              ? {
                  name: activePatient.name,
                  age: activePatient.age,
                  gender: activePatient.gender,
                  dept: activePatient.dept,
                }
              : null
          }
        />
      )}
      {printData && (
        <PrintablePrescription
          data={printData}
          autoPrint={autoPrint}
          onClose={() => setPrintData(null)}
        />
      )}
    </StaffShell>
  )
}
