'use client'

import { useMemo, useState } from 'react'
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
  updateAppointmentStatusInStore,
  releaseConsultationInStore,
} from '@/lib/hms-store'

interface DoctorQueuePatient {
  token: number
  name: string
  age: number
  gender: string
  phone: string
  dept: string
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

const INITIAL_DOCTOR_QUEUE: DoctorQueuePatient[] = [
  {
    token: 3,
    name: 'Anil Sharma',
    age: 42,
    gender: 'Male',
    phone: '984158210',
    dept: 'Cardiology',
    vitals: { bp: '135/88', pulse: '78 bpm', temp: '98.4°F', spo2: '97%' },
    history: 'Known case of Mild Hypertension (2 yrs). Chest tightness on exertion since 3 days.',
    status: 'in_consultation',
    isPresent: true,
    callToken: 'CALL-001',
  },
  {
    token: 5,
    name: 'Ramesh Verma',
    age: 55,
    gender: 'Male',
    phone: '94242876',
    dept: 'Diabetes',
    vitals: { bp: '124/80', pulse: '72 bpm', temp: '98.6°F', spo2: '98%' },
    history: 'Type 2 Diabetes mellitus (6 yrs). Routine follow-up & HbA1c check.',
    status: 'waiting',
    isPresent: true,
    callToken: 'CALL-002',
  },
  {
    token: 7,
    name: 'Kavita Singh',
    age: 34,
    gender: 'Female',
    phone: '972445045',
    dept: 'Cardiology',
    vitals: { bp: '118/76', pulse: '82 bpm', temp: '98.8°F', spo2: '99%' },
    history: 'Palpitations during evening hours. No prior cardiac history.',
    status: 'waiting',
    isPresent: false,
    callToken: 'CALL-003',
  },
  {
    token: 9,
    name: 'Mohan Gupta',
    age: 61,
    gender: 'Male',
    phone: '902244332',
    dept: 'Asthma',
    vitals: { bp: '130/84', pulse: '88 bpm', temp: '99.1°F', spo2: '95%' },
    history: 'Chronic Bronchial Asthma. Wheezing & nocturnal cough.',
    status: 'waiting',
    isPresent: false,
    callToken: 'CALL-004',
  },
]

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
  const [tab, setTab] = useState('queue')
  const queue: DoctorQueuePatient[] = useMemo(
    () =>
      hms.appointments
        .filter((a) => a.status !== 'no_show')
        .map((a) => ({
          token: a.token,
          name: a.name,
          age: a.age,
          gender: a.gender,
          phone: a.phone,
          dept: a.dept,
          vitals: {
            bp: a.vitals?.bp ?? '120/80',
            pulse: a.vitals?.pulse ? `${a.vitals.pulse} bpm` : '76 bpm',
            temp: a.vitals?.temp ? `${a.vitals.temp}°F` : '98.6°F',
            spo2: a.vitals?.spo2 ? `${a.vitals.spo2}%` : '98%',
          },
          history: a.reason || a.vitals?.notes || 'OPD consultation visit.',
          status: a.status === 'with_doctor' ? 'in_consultation' : a.status === 'completed' ? 'completed' : 'waiting',
          isPresent: a.status === 'checked_in' || a.status === 'with_doctor',
          callToken: `CALL-${String(a.token).padStart(3, '0')}`,
        })),
    [hms.appointments],
  )
  const [activeToken, setActiveToken] = useState<number>(3)

  // Consultation state
  const [chiefComplaint, setChiefComplaint] = useState('Chest tightness on exertion since 3 days, accompanied by mild fatigue.')
  const [diagnosis, setDiagnosis] = useState('Angina Pectoris / Suspected Ischemic Heart Disease')
  const [clinicalNotes, setClinicalNotes] = useState('S1, S2 heard. Mild bilateral pedal edema. Advised ECG & Lipid profile. Low sodium diet.')
  const [followUpDate, setFollowUpDate] = useState('2027-01-05')

  // Prescription Builder
  const [rxList, setRxList] = useState<PrescriptionItem[]>([
    { id: 'rx1', name: 'Tab. Telmisartan', dosage: '40mg', frequency: 'OD (Morning)', duration: '30 days', instructions: 'After food' },
    { id: 'rx2', name: 'Tab. Atorvastatin', dosage: '10mg', frequency: 'HS (Night)', duration: '30 days', instructions: 'Before sleep' },
    { id: 'rx3', name: 'Tab. Aspirin', dosage: '75mg', frequency: 'OD (Afternoon)', duration: '30 days', instructions: 'After lunch' },
  ])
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

  // Diagnostic Orders state
  const [selectedOrders, setSelectedOrders] = useState<string[]>(['d2', 'd6'])
  const [savedSuccess, setSavedSuccess] = useState<string | null>(null)

  const activePatient = useMemo(() => queue.find((p) => p.token === activeToken) || queue[0], [queue, activeToken])

  const stats = useMemo(() => ({
    inQueue: queue.filter((p) => p.status === 'waiting').length,
    inConsult: queue.filter((p) => p.status === 'in_consultation').length,
    seenToday: queue.filter((p) => p.status === 'completed').length,
    prescriptionsSent: hms.prescriptions.length,
  }), [queue, hms.prescriptions.length])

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
      doctorName: 'Dr. Suman Nag',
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
      `Consultation completed for Token #${activePatient.token} (${activePatient.name}). ${rxList.length} Rx item(s) sent to Pharmacy & ${orderedTests.length} test(s) sent to Lab.`,
    )
    setRxList([])
    setSelectedOrders([])
    const next = queue.find((p) => p.status === 'waiting' && p.token !== activePatient.token)
    if (next) {
      setActiveToken(next.token)
      if (advanceNext) {
        updateAppointmentStatusInStore(next.token, 'with_doctor', 'doctor')
        setTab('queue')
      }
    } else if (advanceNext) {
      setTab('queue')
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

  const downloadPrescription = () => {
    if (!activePatient || rxList.length === 0) return
    const lines = [
      'JEEVAN HOSPITAL, KON DAGAON',
      'E-Prescription',
      '================================',
      `Doctor:  Dr. Suman Nag (Cardiology / General Medicine)`,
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
      'Ph: 07742-222100 | Emergency: 102 / 108',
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
    { id: 'queue', label: 'My OPD Queue' },
    { id: 'present', label: 'Who is Present' },
    { id: 'consultation', label: 'Consultation EMR' },
    { id: 'prescription', label: 'E-Prescription Builder' },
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
      subtitle="Comprehensive EMR, live token queue, bilingual prescription builder & PC&PNDT ordering."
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
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Waiting in Queue" value={stats.inQueue} accent="teal" />
            <StatCard label="Currently Seeing" value={stats.inConsult} accent="blue" />
            <StatCard label="Patients Seen Today" value={stats.seenToday} />
            <StatCard label="E-Prescriptions Issued" value={stats.prescriptionsSent} />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Live Consultation Queue — Dr. Suman Nag (Cardiology / Gen Med)</h3>
              <span className="text-xs font-semibold text-slate-500">Chamber #4 · OPD Wing A</span>
            </div>
            <div className="divide-y divide-slate-100">
              {queue.map((p) => (
                <div key={p.token} className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${p.token === activeToken ? 'bg-teal-50/50' : 'hover:bg-slate-50'}`}>
                  <div className="flex items-center gap-4">
                    <span className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg ${
                      p.status === 'in_consultation' ? 'bg-teal-600 text-white shadow-sm' :
                      p.status === 'completed' ? 'bg-slate-200 text-slate-600' : 'bg-slate-900 text-white'
                    }`}>
                      #{p.token}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-900 text-base">{p.name}</p>
                        <span className="text-xs text-slate-500">({p.age} yrs · {p.gender})</span>
                        {p.status === 'in_consultation' && (
                          <span className="text-[10px] font-black uppercase tracking-wider bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full">
                            Active Consultation
                          </span>
                        )}
                        {p.status === 'completed' && (
                          <span className="text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                            Completed
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{p.history}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-[11px] font-semibold text-slate-600">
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
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'consultation' && (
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
              <PillIcon size={18} className="text-teal-600" /> Prescribe Medicines for Token #{activePatient.token} ({activePatient.name})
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
          </div>

          <div className="bg-white border border-teal-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 bg-teal-50 border-b border-teal-100">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <SearchIcon size={16} className="text-teal-600" />
                Medicine Library
                <span className="text-xs font-semibold text-slate-500">({libraryResults.length} of {MEDICINE_LIBRARY.length})</span>
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">Click any medicine to auto-fill dosage, frequency and duration in the form above.</p>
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
                libraryResults.map((med) => (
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
                    <span className="text-xs font-bold text-teal-600 group-hover:underline shrink-0">Select</span>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h4 className="font-bold text-slate-900 text-sm">Active E-Prescription Medication List</h4>
              <span className="text-xs text-slate-400">{rxList.length} items added</span>
            </div>
            <div className="divide-y divide-slate-100">
              {rxList.map((item) => (
                <div key={item.id} className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">
                      {item.name} <span className="text-slate-500 font-semibold">({item.dosage})</span>
                    </p>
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
              ))}
            </div>
          </div>

          <button
            onClick={downloadPrescription}
            disabled={rxList.length === 0}
            className="w-full bg-lime-500 hover:bg-lime-600 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold text-sm py-4 rounded-2xl flex items-center justify-center gap-2 transition shadow-sm"
          >
            <DownloadIcon size={16} /> Download / Print E-Prescription
          </button>

          {rxList.length > 0 && (
            <button
              onClick={releaseVisit}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-4 rounded-2xl flex items-center justify-center gap-2 transition shadow-sm"
            >
              <UserCheckIcon size={16} /> Release to Pharmacy & Call Next Patient
            </button>
          )}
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
    </StaffShell>
  )
}
