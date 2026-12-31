'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import StaffShell, { StatCard, EmptyState } from '@/components/StaffShell'
import {
  useHmsState,
  useActiveSession,
  addAppointmentToStore,
  cancelAppointmentInStore,
  payInvoiceInStore,
  addFeedbackInStore,
  type HmsPrescription,
  type HmsLabReport,
} from '@/lib/hms-store'
import {
  CalendarIcon,
  UltrasoundIcon,
  CheckCircleIcon,
  DownloadIcon,
  FileTextIcon,
  HeartPulseIcon,
  StethoscopeIcon,
  PlusIcon,
  UserCheckIcon,
  MegaphoneIcon,
} from '@/components/icons/MedicalIcons'

interface PatientAppointmentView {
  id: string
  doctor: string
  dept: string
  date: string
  time: string
  token: string
  status: 'upcoming' | 'completed' | 'cancelled'
}

export default function PatientPortal() {
  const hms = useHmsState()
  const { session, ready } = useActiveSession()
  const [tab, setTab] = useState('appointments')
  const [paidInvoiceMsg, setPaidInvoiceMsg] = useState<string | null>(null)
  const [showBooking, setShowBooking] = useState(false)
  const [booking, setBooking] = useState({
    doctor: 'Dr. Suman Nag',
    dept: 'Gynaecology',
    date: '',
    time: '10:30 AM',
    reason: '',
  })
  const [bookingMsg, setBookingMsg] = useState<string | null>(null)
  const [cancelMsg, setCancelMsg] = useState<string | null>(null)

  const activePatient = useMemo(() => {
    if (!session || session.role !== 'patient') return null
    return (
      hms.patients.find((p) => p.id === session.id || (session.mobile && p.mobile === session.mobile)) || {
        id: session.id,
        username: session.id,
        fullName: session.name,
        mobile: session.mobile || '',
        dob: '',
        age: 0,
        gender: '',
        address: '',
        createdAt: '',
      }
    )
  }, [session, hms.patients])

  const matchesPatient = (phone?: string, name?: string) => {
    if (!activePatient) return false
    const cleanTarget = (phone || '').replace(/\D/g, '')
    const cleanUser = (activePatient.mobile || '').replace(/\D/g, '')
    if (cleanUser && cleanTarget && cleanUser === cleanTarget) return true
    if (name && name.trim().toLowerCase() === activePatient.fullName.trim().toLowerCase()) return true
    return false
  }

  const apptList: PatientAppointmentView[] = useMemo(() => {
    if (!activePatient) return []
    return hms.appointments
      .filter((a) => matchesPatient(a.phone, a.name))
      .slice()
      .reverse()
      .map((a) => ({
        id: a.id,
        doctor: a.doctor,
        dept: a.dept,
        date: a.date,
        time: a.time,
        token: `Token #${a.token}`,
        status:
          a.status === 'completed'
            ? 'completed'
            : a.status === 'cancelled' || a.status === 'no_show'
              ? 'cancelled'
              : 'upcoming',
      }))
  }, [hms.appointments, activePatient])

  const myPrescriptions = useMemo(
    () => (activePatient ? hms.prescriptions.filter((p) => matchesPatient(p.patientPhone, p.patient)) : []),
    [hms.prescriptions, activePatient],
  )

  const myReports = useMemo(
    () => (activePatient ? hms.labReports.filter((r) => matchesPatient(r.patientPhone, r.patientName)) : []),
    [hms.labReports, activePatient],
  )

  const myPendingLabOrders = useMemo(
    () =>
      activePatient
        ? hms.labOrders.filter((o) => o.status !== 'completed' && matchesPatient(o.patientPhone, o.patientName))
        : [],
    [hms.labOrders, activePatient],
  )

  const myInvoices = useMemo(
    () => (activePatient ? hms.invoices.filter((i) => matchesPatient(i.patientPhone, i.patient)) : []),
    [hms.invoices, activePatient],
  )

  const myFeedbacks = useMemo(
    () => (activePatient ? hms.feedbacks.filter((f) => matchesPatient(f.patientPhone, f.patientName)) : []),
    [hms.feedbacks, activePatient],
  )

  const pendingAmount = myInvoices
    .filter((i) => i.status === 'pending')
    .reduce((s, i) => s + i.amount, 0)

  const bookAppointment = () => {
    if (!activePatient) return
    if (!booking.date) {
      setBookingMsg('Pick a date to confirm your booking.')
      return
    }
    const created = addAppointmentToStore({
      name: activePatient.fullName,
      age: activePatient.age || 30,
      gender: activePatient.gender || 'Other',
      phone: activePatient.mobile,
      dept: booking.dept,
      doctor: booking.doctor,
      date: booking.date,
      time: booking.time,
      reason: booking.reason,
    })
    setCancelMsg(null)
    setBookingMsg(
      `Appointment booked with ${booking.doctor} on ${created.date} at ${booking.time}. Your token is Token #${created.token}.`,
    )
    setBooking({ doctor: 'Dr. Suman Nag', dept: 'Gynaecology', date: '', time: '10:30 AM', reason: '' })
    setShowBooking(false)
  }

  const handleCancelAppointment = (a: PatientAppointmentView) => {
    if (!activePatient) return
    cancelAppointmentInStore(a.id, activePatient.fullName)
    setBookingMsg(null)
    setCancelMsg(`Cancelled ${a.token} (${a.doctor} · ${a.date}).`)
  }

  const handlePayInvoice = (invoiceId: string, amount: number) => {
    if (!activePatient) return
    payInvoiceInStore(invoiceId, 'UPI', activePatient.fullName)
    setPaidInvoiceMsg(`Payment of ₹${amount.toLocaleString('en-IN')} marked paid for ${invoiceId}.`)
  }

  const downloadPrescription = (p: HmsPrescription) => {
    if (!activePatient) return
    const lines = [
      'JEEVAN HOSPITAL, KONDAGAON',
      'Consultation & E-Prescription',
      '================================',
      `Rx ID:   ${p.id}`,
      `Doctor:  ${p.doctor}`,
      `Date:    ${p.date}`,
      `Patient: ${activePatient.fullName}${activePatient.age ? ` (${activePatient.gender} · ${activePatient.age}y)` : ''}`,
      `Mobile:  ${activePatient.mobile}`,
      '',
      'MEDICINES:',
      ...p.items.map((m) => `  • ${m.name} — ${m.frequency} (${m.days} days)`),
      '',
      `DOCTOR'S NOTES: ${p.notes || 'Follow dosage instructions as prescribed.'}`,
      '',
      '================================',
      'Jeevan Hospital, Kondagaon, Chhattisgarh',
      'Ph: 7974503182 | 9509643085 | Emergency: 102 / 108',
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `JeevanHospital_Prescription_${p.id}_${p.date}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const downloadReport = (rep: HmsLabReport) => {
    if (!activePatient) return
    const lines = [
      'JEEVAN HOSPITAL, KONDAGAON',
      `Diagnostic Report: ${rep.serviceName}`,
      '================================',
      `Report ID: ${rep.id}`,
      `Category:  ${rep.category}`,
      `Published: ${rep.publishDate}`,
      `Patient:   ${activePatient.fullName}`,
      `Verified:  ${rep.verifiedBy}`,
      '',
      'FINDINGS:',
      `  ${rep.findings || 'Reviewed by clinical specialist.'}`,
      '',
      '================================',
      'Jeevan Hospital, Kondagaon, Chhattisgarh',
      'Ph: 7974503182 | 9509643085',
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `JeevanHospital_Report_${rep.id}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const [feedbackForm, setFeedbackForm] = useState({
    appointmentId: '',
    doctor: '',
    rating: 0,
    facilityRating: 0,
    comment: '',
  })
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false)

  const completedAppointments = apptList.filter((a) => a.status === 'completed')

  const handleFeedbackSubmit = () => {
    if (!activePatient || !feedbackForm.doctor || feedbackForm.rating === 0) return
    addFeedbackInStore({
      appointmentId: feedbackForm.appointmentId,
      patientName: activePatient.fullName,
      patientPhone: activePatient.mobile,
      doctor: feedbackForm.doctor,
      rating: feedbackForm.rating,
      facilityRating: feedbackForm.facilityRating || feedbackForm.rating,
      comment: feedbackForm.comment,
    })
    setFeedbackSubmitted(true)
    setFeedbackForm({ appointmentId: '', doctor: '', rating: 0, facilityRating: 0, comment: '' })
    setTimeout(() => setFeedbackSubmitted(false), 4000)
  }

  const tabs = [
    { id: 'appointments', label: 'Appointments & Tokens' },
    { id: 'prescriptions', label: 'Prescriptions' },
    { id: 'reports', label: 'Diagnostic Reports' },
    { id: 'invoices', label: 'Invoices & Payments' },
    { id: 'feedback', label: 'Patient Feedback' },
  ]

  if (!ready) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center text-sm text-slate-500">
        Loading Patient Portal…
      </div>
    )
  }

  if (!activePatient) {
    return (
      <StaffShell
        role="patient"
        roleLabel="Patient Portal"
        title="My Health Dashboard"
        subtitle="Sign in or create an account to view your personal health records."
      >
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 text-center max-w-lg mx-auto shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center mx-auto mb-4">
            <UserCheckIcon size={22} className="text-teal-600" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Sign in to your Patient Account</h2>
          <p className="text-sm text-slate-500 mt-1.5">
            Create your account or sign in with your registered 10-digit mobile number to book OPD tokens, view prescriptions, and track reports.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/login"
              className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold px-6 py-3 rounded-xl transition"
            >
              Sign In / Create Account
            </Link>
            <Link
              href="/"
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold px-6 py-3 rounded-xl transition"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </StaffShell>
    )
  }

  const profileSubtitle = [
    activePatient.fullName,
    activePatient.gender && activePatient.age ? `${activePatient.gender.charAt(0)}-${activePatient.age}` : null,
    activePatient.mobile ? `+91 ${activePatient.mobile}` : null,
    activePatient.id,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <StaffShell
      role="patient"
      roleLabel="Patient Portal"
      title="My Health Dashboard"
      subtitle={profileSubtitle}
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {hms.broadcasts.length > 0 && (
        <div className="mb-5 bg-teal-50 border border-teal-200 rounded-2xl px-4 py-3 flex items-start gap-3">
          <MegaphoneIcon size={18} className="text-teal-700 shrink-0 mt-0.5" />
          <div className="text-xs text-teal-900">
            <span className="font-bold">Hospital Notice ({hms.broadcasts[0].sentAt}): </span>
            {hms.broadcasts[0].message}
          </div>
        </div>
      )}

      {tab === 'appointments' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard
              label="Upcoming Appointments"
              value={apptList.filter((a) => a.status === 'upcoming').length}
              accent="teal"
            />
            <StatCard label="Past Visits" value={completedAppointments.length} />
            <StatCard label="Reports Available" value={myReports.length} accent="blue" />
            <StatCard
              label="Pending Payment"
              value={`₹${pendingAmount.toLocaleString('en-IN')}`}
              accent={pendingAmount > 0 ? 'red' : 'teal'}
            />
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
                <select
                  value={booking.doctor}
                  onChange={(e) => setBooking({ ...booking, doctor: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none"
                >
                  <option>Dr. Suman Nag</option>
                  <option>Dr. O.P. Nag</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Department</label>
                <select
                  value={booking.dept}
                  onChange={(e) => setBooking({ ...booking, dept: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none"
                >
                  {hms.departments.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Date</label>
                <input
                  type="date"
                  value={booking.date}
                  onChange={(e) => setBooking({ ...booking, date: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Time</label>
                <select
                  value={booking.time}
                  onChange={(e) => setBooking({ ...booking, time: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none"
                >
                  {['09:00 AM', '10:30 AM', '11:30 AM', '03:00 PM', '04:30 PM', '06:30 PM'].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Reason for visit</label>
                <input
                  value={booking.reason}
                  onChange={(e) => setBooking({ ...booking, reason: e.target.value })}
                  placeholder="e.g. fever, follow-up, blood sugar check"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  onClick={bookAppointment}
                  className="w-full bg-lime-500 hover:bg-lime-600 text-slate-950 font-bold text-sm py-3 rounded-xl flex items-center justify-center gap-2 transition"
                >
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

          {cancelMsg && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
              <CheckCircleIcon size={20} className="text-amber-600 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-900">{cancelMsg}</p>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">My Consultations & OPD Tokens</h3>
            </div>
            {apptList.length === 0 ? (
              <div className="px-5 py-12 text-center text-sm text-slate-400">
                No appointments booked yet. Click <strong>Book Appointment</strong> above to generate your first OPD token.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {apptList.map((a) => (
                  <div
                    key={a.id}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                          a.status === 'upcoming' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <StethoscopeIcon size={22} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{a.doctor}</p>
                        <p className="text-xs text-slate-500">
                          {a.dept} · {a.date} at {a.time}
                        </p>
                        <p className="text-xs font-mono text-slate-400 mt-0.5">Token: {a.token}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {a.status === 'upcoming' && (
                        <button
                          type="button"
                          onClick={() => handleCancelAppointment(a)}
                          className="text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-lg transition"
                        >
                          Cancel
                        </button>
                      )}
                      <span
                        className={`text-xs font-bold px-3.5 py-1.5 rounded-full ${
                          a.status === 'upcoming'
                            ? 'bg-teal-50 text-teal-700 border border-teal-200'
                            : a.status === 'cancelled'
                              ? 'bg-slate-100 text-slate-400 line-through'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {a.status === 'upcoming' ? 'Upcoming' : a.status === 'cancelled' ? 'Cancelled' : 'Completed'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'prescriptions' && (
        <div className="space-y-4">
          {myPrescriptions.length === 0 ? (
            <EmptyState
              icon={<HeartPulseIcon size={28} className="text-slate-300" />}
              title="No prescriptions yet"
              hint="E-prescriptions issued by your doctor after an OPD consultation will appear here automatically."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myPrescriptions.map((p) => (
                <div key={p.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <p className="font-bold text-slate-900">{p.doctor}</p>
                      <p className="text-xs text-slate-500">
                        {p.id} · {p.date} · {p.status === 'dispensed' ? 'Dispensed' : 'Ready at Pharmacy'}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center">
                      <HeartPulseIcon size={20} className="text-teal-600" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    {p.items.map((med, i) => (
                      <div key={i} className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm">
                        <span className="text-slate-900 font-medium">
                          {med.name} — {med.frequency} ({med.days} days)
                        </span>
                      </div>
                    ))}
                  </div>
                  {p.notes && (
                    <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-xs text-amber-800">
                      <strong>Doctor&apos;s Instructions:</strong> {p.notes}
                    </div>
                  )}
                  <button
                    onClick={() => downloadPrescription(p)}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-2 transition"
                  >
                    <DownloadIcon size={14} /> Download E-Prescription
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-4">
          {myReports.length === 0 && myPendingLabOrders.length === 0 ? (
            <EmptyState
              icon={<FileTextIcon size={28} className="text-slate-300" />}
              title="No diagnostic reports yet"
              hint="Lab tests and radiology scans ordered by your doctor will show here once ordered and published by the lab."
            />
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-900">My Diagnostic & Pathology Reports</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {myReports.map((rep) => (
                  <div key={rep.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-teal-50 border border-teal-100 text-teal-600 shrink-0">
                        <FileTextIcon size={18} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{rep.serviceName}</p>
                        <p className="text-xs text-slate-500">
                          {rep.category} · {rep.publishDate} · Verified by {rep.verifiedBy}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => downloadReport(rep)}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-1.5 transition shrink-0 self-start sm:self-auto"
                    >
                      <DownloadIcon size={14} /> Download Report
                    </button>
                  </div>
                ))}
                {myPendingLabOrders.map((ord) => (
                  <div key={ord.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-50 border border-amber-100 text-amber-600 shrink-0">
                        <UltrasoundIcon size={18} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{ord.serviceName}</p>
                        <p className="text-xs text-slate-500">
                          {ord.category} · Ordered {ord.orderTime} by {ord.doctorName}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3.5 py-1.5 rounded-full shrink-0 self-start sm:self-auto">
                      {ord.status === 'pending' ? 'Queued at Lab' : 'In Progress'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'invoices' && (
        <div className="space-y-4">
          {paidInvoiceMsg && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
              <CheckCircleIcon size={20} className="text-emerald-600 shrink-0" />
              <p className="font-bold text-emerald-900 text-sm">{paidInvoiceMsg}</p>
            </div>
          )}
          {myInvoices.length === 0 ? (
            <EmptyState
              icon={<FileTextIcon size={28} className="text-slate-300" />}
              title="No invoices yet"
              hint="Consultation, lab, and pharmacy bills for your visits will appear here."
            />
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-900">Bills & Payment History</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {myInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50"
                  >
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{inv.id}</p>
                      <p className="text-xs text-slate-500">
                        {inv.date} · {inv.items}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-slate-900">₹{inv.amount.toLocaleString('en-IN')}</span>
                      {inv.status === 'pending' ? (
                        <button
                          type="button"
                          onClick={() => handlePayInvoice(inv.id, inv.amount)}
                          className="bg-lime-500 hover:bg-lime-600 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition shrink-0"
                        >
                          Mark Paid (UPI)
                        </button>
                      ) : inv.status === 'cancelled' ? (
                        <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1.5 rounded-full shrink-0 line-through">
                          Cancelled
                        </span>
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
          )}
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
                <p className="text-xs text-slate-500">
                  Help us improve after a completed visit. Your feedback reaches the hospital team directly.
                </p>
              </div>
            </div>

            {feedbackSubmitted && (
              <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-3">
                <CheckCircleIcon size={16} className="text-emerald-600" />
                <p className="text-xs text-emerald-700">Thank you! Your feedback has been submitted.</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Select Visit</label>
                <select
                  value={feedbackForm.appointmentId}
                  onChange={(e) => {
                    const apt = completedAppointments.find((a) => a.id === e.target.value)
                    setFeedbackForm({ ...feedbackForm, appointmentId: e.target.value, doctor: apt?.doctor || '' })
                  }}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white outline-none focus:ring-2 focus:ring-lime-500"
                >
                  <option value="">— Choose a completed visit —</option>
                  {completedAppointments.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.doctor} · {a.date} · {a.token}
                    </option>
                  ))}
                </select>
                {completedAppointments.length === 0 && (
                  <p className="text-xs text-slate-400 mt-1">
                    No completed visits yet — feedback opens once your visit is marked completed by the doctor.
                  </p>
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
                      className={`text-2xl transition ${
                        star <= feedbackForm.rating ? 'text-amber-400' : 'text-slate-300 hover:text-amber-300'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                  {feedbackForm.rating > 0 && (
                    <span className="ml-2 text-xs font-bold text-slate-500">
                      {['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][feedbackForm.rating - 1]}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">
                  Hospital Facilities & Staff
                </label>
                <select
                  value={feedbackForm.facilityRating}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white outline-none focus:ring-2 focus:ring-lime-500"
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, facilityRating: Number(e.target.value) })}
                >
                  <option value="0">Rate facilities & staff…</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {'★'.repeat(n)}
                      {'☆'.repeat(5 - n)} — {['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][n - 1]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">
                  Comments (optional)
                </label>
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

          {myFeedbacks.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-sm">Your Previous Feedback</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {myFeedbacks.map((fb) => (
                  <div key={fb.id} className="px-5 py-3.5">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-sm text-slate-900">{fb.doctor}</p>
                      <span className="text-xs font-bold text-amber-500">
                        {'★'.repeat(fb.rating)}
                        {'☆'.repeat(5 - fb.rating)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{fb.date}</p>
                    {fb.comment && (
                      <p className="text-xs text-slate-600 mt-1.5 bg-slate-50 rounded-lg px-3 py-2">{fb.comment}</p>
                    )}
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
