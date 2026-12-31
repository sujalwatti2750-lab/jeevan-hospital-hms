'use client'

import { useMemo, useState } from 'react'
import StaffShell, { StatCard } from '@/components/StaffShell'
import { useHmsState, addAppointmentToStore } from '@/lib/hms-store'
import {
  CalendarIcon,
  ClipboardIcon,
  ActivityIcon,
  ReceiptIcon,
  UltrasoundIcon,
  CheckCircleIcon,
  DownloadIcon,
  FileTextIcon,
  HeartPulseIcon,
  StethoscopeIcon,
  PlusIcon,
} from '@/components/icons/MedicalIcons'

interface PatientAppointment {
  id: string
  doctor: string
  dept: string
  date: string
  time: string
  token: string
  status: 'upcoming' | 'completed' | 'cancelled'
}

interface PatientPrescription {
  id: string
  doctor: string
  date: string
  medicines: string[]
  notes: string
}

interface PatientReport {
  id: string
  type: string
  category: string
  date: string
  status: 'available' | 'processing'
}

interface PatientInvoice {
  id: string
  date: string
  description: string
  amount: number
  status: 'paid' | 'pending'
  method: string
}

interface PatientFeedback {
  id: string
  appointmentId: string
  rating: number
  comment: string
  date: string
  doctor: string
}

const APPTS: PatientAppointment[] = [
  {
    id: 'apt1',
    doctor: 'Dr. Suman Nag',
    dept: 'Cardiology / General Medicine',
    date: '2027-01-05',
    time: '10:30 AM',
    token: 'TCK-1024',
    status: 'upcoming',
  },
  {
    id: 'apt2',
    doctor: 'Dr. Suman Nag',
    dept: 'Cardiology / General Medicine',
    date: '2026-12-29',
    time: '09:00 AM',
    token: 'TCK-0891',
    status: 'completed',
  },
  {
    id: 'apt3',
    doctor: 'Dr. O.P. Nag',
    dept: 'General OPD',
    date: '2026-11-14',
    time: '05:30 PM',
    token: 'TCK-0412',
    status: 'completed',
  },
]

const PRESCR: PatientPrescription[] = [
  {
    id: 'rxc1',
    doctor: 'Dr. Suman Nag',
    date: '2026-12-29',
    medicines: [
      'Tab. Telmisartan 40mg — 1 in the morning',
      'Tab. Atorvastatin 10mg — 1 at night',
      'Tab. Aspirin 75mg — 1 after lunch',
    ],
    notes: 'Keep blood pressure under 130/80. Follow a low-salt diet. Walk for 20 minutes daily.',
  },
  {
    id: 'rxc2',
    doctor: 'Dr. O.P. Nag',
    date: '2026-11-14',
    medicines: ['Paracetamol 500mg — 1 at night if fever (SOS)'],
    notes: 'Hydration and rest. Contact reception if fever persists for more than 2 days.',
  },
]

const REPORTS: PatientReport[] = [
  { id: 'rep1', type: '12-Lead Electrocardiogram (ECG)', category: 'Cardiology', date: '2026-12-29', status: 'available' },
  { id: 'rep2', type: 'Lipid Profile Complete', category: 'Pathology', date: '2026-12-29', status: 'available' },
  { id: 'rep3', type: 'Obstetric Ultrasound', category: 'Radiology', date: '2026-12-30', status: 'processing' },
]

const INVOICES: PatientInvoice[] = [
  {
    id: 'INV-2026-045',
    date: '2026-12-29',
    description: 'Consultation fee (Cardiology) + ECG + Lipid Profile',
    amount: 1850,
    status: 'pending',
    method: 'UPI',
  },
  {
    id: 'INV-2026-012',
    date: '2026-11-14',
    description: 'Consultation fee (General OPD)',
    amount: 300,
    status: 'paid',
    method: 'Cash',
  },
]

export default function PatientPortal() {
  const hms = useHmsState()
  const [tab, setTab] = useState('appointments')
  const [payingInvoice, setPayingInvoice] = useState<string | null>(null)
  const [paidInvoiceId, setPaidInvoiceId] = useState<string | null>(null)
  const [invoicList, setInvoicList] = useState(INVOICES)
  const [localAppts, setLocalAppts] = useState<PatientAppointment[]>(APPTS)
  const apptList = useMemo(() => {
    const liveAppts: PatientAppointment[] = hms.appointments.map((a) => ({
      id: a.id,
      doctor: a.doctor,
      dept: a.dept,
      date: a.date,
      time: a.time,
      token: `Token #${a.token}`,
      status: a.status === 'completed' ? 'completed' : a.status === 'no_show' ? 'cancelled' : 'upcoming',
    }))
    return [...liveAppts, ...localAppts]
  }, [hms.appointments, localAppts])
  const [showBooking, setShowBooking] = useState(false)
  const [booking, setBooking] = useState({ doctor: 'Dr. Suman Nag', dept: 'Cardiology', date: '', time: '10:30 AM', reason: '' })
  const [bookingMsg, setBookingMsg] = useState<string | null>(null)

  const bookAppointment = () => {
    if (!booking.date) {
      setBookingMsg('Pick a date to confirm your booking.')
      return
    }
    const appt: PatientAppointment = {
      id: `apt${Date.now()}`,
      doctor: booking.doctor,
      dept: `${booking.dept}`,
      date: booking.date,
      time: booking.time,
      token: `TCK-${String(1100 + apptList.length)}`,
      status: 'upcoming',
    }
    const created = addAppointmentToStore({ name: 'Anil Sharma', age: 42, gender: 'Male', phone: '9876543218', dept: booking.dept, doctor: booking.doctor, date: booking.date, reason: booking.reason })
    appt.token = `Token #${created.token}`
    setBookingMsg(`Appointment booked with ${booking.doctor} on ${appt.date} at ${booking.time}. Your token is ${appt.token}.`)
    setBooking({ doctor: 'Dr. Suman Nag', dept: 'Cardiology', date: '', time: '10:30 AM', reason: '' })
    setShowBooking(false)
  }

  const downloadPrescription = (p: PatientPrescription) => {
    const lines = [
      'JEEVAN HOSPITAL, KON DAGAON',
      'Consultation & E-Prescription',
      '================================',
      `Doctor: ${p.doctor}`,
      `Date:   ${p.date}`,
      `Patient: Anil Sharma (M-42)`,
      '',
      'MEDICINES:',
      ...p.medicines.map((m) => `  • ${m}`),
      '',
      `DOCTOR'S NOTES: ${p.notes}`,
      '',
      '================================',
      'Jeevan Hospital, Kondagaon, Chhattisgarh',
      'Ph: 07742-222100 | Emergency: 102 / 108',
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `JeevanHospital_Prescription_${p.doctor.replace(/\s|\.+/g, '_')}_${p.date}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const downloadReport = (rep: PatientReport) => {
    const lines = [
      'JEEVAN HOSPITAL, KON DAGAON',
      `Diagnostic Report: ${rep.type}`,
      '================================',
      `Category: ${rep.category}`,
      `Date:     ${rep.date}`,
      `Patient:  Anil Sharma (M-42)`,
      '',
      'RESULTS:',
      '  [Report image and values available in this file placeholder.]',
      '  For the full report, please visit the hospital or call reception.',
      '',
      'Verified & published by Jeevan Hospital Pathology Lab.',
      '',
      '================================',
      'Jeevan Hospital, Kondagaon, Chhattisgarh',
      'Ph: 07742-222100 | Emergency: 102 / 108',
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `JeevanHospital_Report_${rep.id}_${rep.date}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const pendingAmount = invoicList
    .filter((i) => i.status === 'pending')
    .reduce((s, i) => s + i.amount, 0)

  const payInvoice = (id: string) => {
    setPayingInvoice(null)
    setInvoicList((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'paid', method: 'UPI' } : i)))
    setPaidInvoiceId(id)
  }

  const payNow = () => {
    const pending = invoicList.find((i) => i.status === 'pending')
    if (pending) payInvoice(pending.id)
  }

  // Patient feedback state
  const [feedbackList, setFeedbackList] = useState<PatientFeedback[]>([])
  const [feedbackForm, setFeedbackForm] = useState({
    appointmentId: apptList.find(a => a.status === 'completed')?.id || '',
    doctor: '',
    rating: 0,
    comment: ''
  })
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false)

  const completedAppointments = apptList.filter(a => a.status === 'completed')

  const handleFeedbackSubmit = () => {
    if (!feedbackForm.doctor || feedbackForm.rating === 0) return
    const newFeedback: PatientFeedback = {
      id: `fb-${Date.now()}`,
      appointmentId: feedbackForm.appointmentId,
      doctor: feedbackForm.doctor,
      rating: feedbackForm.rating,
      comment: feedbackForm.comment,
      date: new Date().toISOString().split('T')[0]
    }
    setFeedbackList([newFeedback, ...feedbackList])
    setFeedbackSubmitted(true)
    setFeedbackForm({ appointmentId: '', doctor: '', rating: 0, comment: '' })
    setTimeout(() => setFeedbackSubmitted(false), 4000)
  }

  const tabs = [
    { id: 'appointments', label: 'Appointments & Tokens' },
    { id: 'prescriptions', label: 'Prescriptions' },
    { id: 'reports', label: 'Diagnostic Reports' },
    { id: 'invoices', label: 'Invoices & Payments' },
    { id: 'feedback', label: 'Patient Feedback' },
  ]

  return (
    <StaffShell
      role="patient"
      roleLabel="Patient Portal"
      title="My Health Dashboard"
      subtitle="Anil Sharma · M-42 · Cardiology & General Medicine"
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === 'appointments' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Upcoming Appointments" value={apptList.filter((a) => a.status === 'upcoming').length} accent="teal" />
            <StatCard label="Past Visits" value={apptList.filter((a) => a.status === 'completed').length} />
            <StatCard label="Reports Available" value={REPORTS.filter((r) => r.status === 'available').length} accent="blue" />
            <StatCard label="Pending Payment" value={`₹${pendingAmount.toLocaleString('en-IN')}`} accent={pendingAmount > 0 ? 'red' : 'teal'} />
          </div>

          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Book a New Appointment</h3>
            <button
              onClick={() => setShowBooking((v) => !v)}
              className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition"
            >
              <PlusIcon size={14} /> {showBooking ? 'Close' : 'Book Appointment'}
            </button>
          </div>

          {showBooking && (
            <div className="bg-white border border-teal-200 rounded-2xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Doctor</label>
                <select value={booking.doctor} onChange={(e) => setBooking({ ...booking, doctor: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none">
                  <option>Dr. Suman Nag</option>
                  <option>Dr. O.P. Nag</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Department</label>
                <select value={booking.dept} onChange={(e) => setBooking({ ...booking, dept: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none">
                  {['Cardiology', 'Diabetes', 'Asthma', 'Hypertension', 'General OPD', 'Orthopedics'].map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Date</label>
                <input type="date" value={booking.date} onChange={(e) => setBooking({ ...booking, date: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Time</label>
                <select value={booking.time} onChange={(e) => setBooking({ ...booking, time: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none">
                  {['09:00 AM', '10:30 AM', '11:00 AM', '02:00 PM', '04:30 PM', '05:30 PM'].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Reason for visit</label>
                <input value={booking.reason} onChange={(e) => setBooking({ ...booking, reason: e.target.value })} placeholder="e.g. chest pain, follow-up, sugar check" className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 outline-none" />
              </div>
              <div className="sm:col-span-2">
                <button onClick={bookAppointment} className="w-full bg-lime-500 hover:bg-lime-600 text-slate-950 font-bold text-sm py-3 rounded-xl flex items-center justify-center gap-2 transition">
                  <CalendarIcon size={16} /> Confirm Booking
                </button>
              </div>
            </div>
          )}

          {bookingMsg && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
              <CheckCircleIcon size={20} className="text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-sm text-emerald-900">{bookingMsg}</p>
            </div>
          )}

          {pendingAmount > 0 && payingInvoice && (
            <div className="bg-slate-900 text-white rounded-2xl p-5 flex items-center justify-between shadow-md">
              <div>
                <p className="font-bold">Ready to pay outstanding balance</p>
                <p className="text-xs text-slate-400">Secure UPI / card gateway · Jeevan Hospital Billing</p>
              </div>
              <button
                onClick={payNow}
                className="bg-lime-500 hover:bg-lime-600 text-slate-950 text-xs font-bold px-6 py-3 rounded-xl shadow-sm transition"
              >
                Pay ₹{pendingAmount.toLocaleString('en-IN')} Now
              </button>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">My Consultations & OPD Tokens</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {apptList.map((a) => (
                <div key={a.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      a.status === 'upcoming' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}>
                      <StethoscopeIcon size={22} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{a.doctor}</p>
                      <p className="text-xs text-slate-500">{a.dept} · {a.date} at {a.time}</p>
                      <p className="text-xs font-mono text-slate-400 mt-0.5">Token: {a.token}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {a.status === 'upcoming' && (
                      <button
                        onClick={() => setLocalAppts((prev) => prev.map((x) => (x.id === a.id ? { ...x, status: 'cancelled' } : x)))}
                        className="text-[11px] font-bold text-slate-500 hover:text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition"
                      >
                        Cancel
                      </button>
                    )}
                    <span className={`text-xs font-bold px-3.5 py-1.5 rounded-full ${
                      a.status === 'upcoming'
                        ? 'bg-teal-50 text-teal-700 border border-teal-200'
                        : a.status === 'cancelled'
                          ? 'bg-slate-100 text-slate-400 line-through'
                          : 'bg-slate-100 text-slate-600'
                    }`}>
                      {a.status === 'upcoming' ? 'Upcoming' : a.status === 'cancelled' ? 'Cancelled' : 'Completed'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'prescriptions' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PRESCR.map((p) => (
              <div key={p.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <p className="font-bold text-slate-900">{p.doctor}</p>
                    <p className="text-xs text-slate-500">Prescription · {p.date}</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center">
                    <HeartPulseIcon size={20} className="text-teal-600" />
                  </div>
                </div>
                <div className="space-y-2">
                  {p.medicines.map((med, i) => (
                    <div key={i} className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm">
                      <span className="text-slate-900 font-medium">{med}</span>
                    </div>
                  ))}
                </div>
                <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-xs text-amber-800">
                  <strong>Doctor's Instructions:</strong> {p.notes}
                </div>
                <button
                  onClick={() => downloadPrescription(p)}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-2 transition"
                >
                  <DownloadIcon size={14} /> Print / Download E-Prescription
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">My Diagnostic & Pathology Reports</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {REPORTS.map((rep) => (
                <div key={rep.id} className="px-5 py-4 flex items-center justify-between hover:bg-slate-50">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      rep.status === 'available'
                        ? 'bg-teal-50 border border-teal-100 text-teal-600'
                        : 'bg-amber-50 border border-amber-100 text-amber-600'
                    }`}>
                      {rep.status === 'available' ? <FileTextIcon size={18} /> : <UltrasoundIcon size={18} />}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{rep.type}</p>
                      <p className="text-xs text-slate-500">{rep.category} · {rep.date}</p>
                    </div>
                  </div>
                  {rep.status === 'available' ? (
                    <button
                      onClick={() => downloadReport(rep)}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-1.5 transition shrink-0"
                    >
                      <DownloadIcon size={14} /> Download Report
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3.5 py-1.5 rounded-full shrink-0">
                      In progress — expected 2 hours
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'invoices' && (
        <div className="space-y-4">
          {paidInvoiceId && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
              <CheckCircleIcon size={20} className="text-emerald-600 shrink-0" />
              <div>
                <p className="font-bold text-emerald-900 text-sm">
                  Payment of ₹{INVOICES.find((i) => i.id === paidInvoiceId)?.amount.toLocaleString('en-IN')} received successfully.
                </p>
                <p className="text-xs text-emerald-700">
                  Transaction receipt has been emailed to <strong>anilsharma@email.com</strong>.
                </p>
              </div>
            </div>
          )}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">Bills & Payment History</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {invoicList.map((inv) => (
                <div key={inv.id} className="px-5 py-4 flex items-center justify-between hover:bg-slate-50">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{inv.id}</p>
                    <p className="text-xs text-slate-500">{inv.date} · {inv.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-black text-slate-900">₹{inv.amount.toLocaleString('en-IN')}</span>
                    {inv.status === 'pending' ? (
                      <button
                        onClick={() => {
                          setPayingInvoice(inv.id)
                          setTab('invoices')
                        }}
                        className="bg-lime-500 hover:bg-lime-600 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition shrink-0"
                      >
                        Pay Now
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full shrink-0">
                        Paid ({inv.method})
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'feedback' && (
        <div className="max-w-2xl space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center">
                <HeartPulseIcon size={20} className="text-teal-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Patient Feedback</h3>
                <p className="text-xs text-slate-500">Help us improve after a completed visit. Your feedback reaches the hospital team directly.</p>
              </div>
            </div>

            {feedbackSubmitted && (
              <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-3">
                <CheckCircleIcon size={16} className="text-emerald-600" />
                <p className="text-xs text-emerald-700">Thank you! Your feedback has been submitted to the hospital team.</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Select Visit</label>
                <select
                  value={feedbackForm.appointmentId}
                  onChange={(e) => {
                    const apt = completedAppointments.find(a => a.id === e.target.value)
                    setFeedbackForm({ ...feedbackForm, appointmentId: e.target.value, doctor: apt?.doctor || '' })
                  }}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white outline-none focus:ring-2 focus:ring-lime-500"
                >
                  <option value="">— Choose a completed visit —</option>
                  {completedAppointments.map((a) => (
                    <option key={a.id} value={a.id}>{a.doctor} · {a.date} · {a.token}</option>
                  ))}
                </select>
                {completedAppointments.length === 0 && (
                  <p className="text-xs text-slate-400 mt-1">No completed visits yet — feedback opens once your visit is marked completed.</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">Doctor Rating</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFeedbackForm({ ...feedbackForm, rating: star })}
                      aria-label={`Rate ${star} out of 5`}
                      className={`text-2xl transition ${star <= feedbackForm.rating ? 'text-amber-400' : 'text-slate-300 hover:text-amber-300'}`}
                    >
                      ★
                    </button>
                  ))}
                  {feedbackForm.rating > 0 && (
                    <span className="ml-2 text-xs font-bold text-slate-500">{['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][feedbackForm.rating - 1]}</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Hospital Facilities & Staff</label>
                <select
                  value={feedbackForm.rating > 0 ? feedbackForm.rating : 0}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white outline-none focus:ring-2 focus:ring-lime-500"
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, comment: `${feedbackForm.comment} ${['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][Number(e.target.value) - 1] || ''}`.trim() })}
                >
                  <option value="0">Rate facilities & staff…</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{'★'.repeat(n)}{'☆'.repeat(5 - n)} — {['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][n - 1]}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Comments (optional)</label>
                <textarea
                  value={feedbackForm.comment}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, comment: e.target.value })}
                  rows={3}
                  placeholder="Share what went well or what we can improve — wait time, staff, treatment, billing…"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 outline-none resize-none"
                />
              </div>

              <button
                onClick={handleFeedbackSubmit}
                disabled={feedbackForm.rating === 0 || !feedbackForm.appointmentId}
                className="w-full bg-lime-500 hover:bg-lime-600 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition"
              >
                <CheckCircleIcon size={16} /> Submit Feedback
              </button>
            </div>
          </div>

          {feedbackList.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-sm">Your Previous Feedback</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {feedbackList.map((fb) => (
                  <div key={fb.id} className="px-5 py-3.5">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-sm text-slate-900">{fb.doctor}</p>
                      <span className="text-xs font-bold text-amber-500">{'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{fb.date} · Token {fb.appointmentId}</p>
                    {fb.comment && <p className="text-xs text-slate-600 mt-1.5 bg-slate-50 rounded-lg px-3 py-2">{fb.comment}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </StaffShell>
  )
}
