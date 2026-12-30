'use client'

import { useMemo, useState } from 'react'
import StaffShell, { StatCard } from '@/components/StaffShell'
import {
  ActivityIcon,
  CheckCircleIcon,
  MapPinIcon,
  ReceiptIcon,
  SpeakerIcon,
  XMarkIcon,
  UserCheckIcon,
  CalendarIcon,
} from '@/components/icons/MedicalIcons'

type QueueStatus = 'waiting' | 'checked_in' | 'with_doctor' | 'completed' | 'no_show'

interface QueuePatient {
  token: number
  name: string
  age: number
  gender: string
  phone: string
  dept: string
  doctor: string
  fee: number
  status: QueueStatus
  payment: 'pending' | 'paid' | 'online'
  paymentMethod?: 'online' | 'cash'
  time: string
}

interface CallbackRow {
  id: string
  name: string
  phone: string
  reason: string
  dept: string
  status: 'pending' | 'contacted' | 'completed'
  time: string
}

interface InvoiceRow {
  id: string
  patient: string
  token: number
  items: string
  amount: number
  status: 'paid' | 'pending'
  method: string
}

interface VitalsRecord {
  token: number
  name: string
  bp: string
  pulse: string
  spo2: string
  temp: string
  triage: 'green' | 'amber' | 'red'
  notes: string
  time: string
}

const TRIAGE_LEVELS: Record<VitalsRecord['triage'], { label: string; cls: string }> = {
  green: { label: 'Stable', cls: 'bg-emerald-100 text-emerald-700' },
  amber: { label: 'Moderate', cls: 'bg-amber-100 text-amber-700' },
  red: { label: 'Urgent', cls: 'bg-red-100 text-red-700' },
}

const INITIAL_QUEUE: QueuePatient[] = [
  { token: 3, name: 'Anil Sharma', age: 42, gender: 'Male', phone: '98••• ••210', dept: 'Cardiology', doctor: 'Dr. Suman Nag', fee: 500, status: 'with_doctor', payment: 'paid', time: '09:15' },
  { token: 5, name: 'Ramesh Verma', age: 55, gender: 'Male', phone: '94••• ••876', dept: 'Diabetes', doctor: 'Dr. O.P. Nag', fee: 300, status: 'checked_in', payment: 'paid', time: '09:32' },
  { token: 7, name: 'Kavita Singh', age: 34, gender: 'Female', phone: '97••• ••045', dept: 'Cardiology', doctor: 'Dr. Suman Nag', fee: 500, status: 'checked_in', payment: 'paid', time: '09:40' },
  { token: 9, name: 'Mohan Gupta', age: 61, gender: 'Male', phone: '90••• ••332', dept: 'Asthma', doctor: 'Dr. O.P. Nag', fee: 300, status: 'waiting', payment: 'pending', time: '09:48' },
  { token: 11, name: 'Sunita Bai', age: 48, gender: 'Female', phone: '99••• ••519', dept: 'Orthopedics', doctor: 'Dr. O.P. Nag', fee: 300, status: 'waiting', payment: 'pending', time: '09:55' },
  { token: 13, name: 'Rajesh Kumar', age: 29, gender: 'Male', phone: '88••• ••674', dept: 'Hypertension', doctor: 'Dr. Suman Nag', fee: 500, status: 'waiting', payment: 'pending', time: '10:02' },
  { token: 15, name: 'Lakshmi Devi', age: 67, gender: 'Female', phone: '91••• ••938', dept: 'Diabetes', doctor: 'Dr. O.P. Nag', fee: 300, status: 'completed', payment: 'paid', time: '08:50' },
  { token: 17, name: 'Bharat Sahu', age: 38, gender: 'Male', phone: '96••• ••127', dept: 'Asthma', doctor: 'Dr. O.P. Nag', fee: 300, status: 'completed', payment: 'paid', time: '08:35' },
]

const INITIAL_CALLBACKS: CallbackRow[] = [
  { id: 'cb1', name: 'Premlata Markam', phone: '982•• ••44', reason: 'Sonography appointment enquiry', dept: 'Radiology', status: 'pending', time: '09:12' },
  { id: 'cb2', name: 'Dinesh Baghel', phone: '975•• ••81', reason: 'Pathology report collection', dept: 'Laboratory', status: 'pending', time: '08:47' },
  { id: 'cb3', name: 'Shanti Netam', phone: '916•• ••09', reason: 'Follow-up booking with Dr. O.P. Nag', dept: 'Diabetes', status: 'contacted', time: 'Yesterday' },
]

const INITIAL_INVOICES: InvoiceRow[] = [
  { id: 'INV-2026-041', patient: 'Anil Sharma', token: 3, items: 'OPD Consult · ECG', amount: 800, status: 'paid', method: 'UPI' },
  { id: 'INV-2026-042', patient: 'Lakshmi Devi', token: 15, items: 'OPD Consult · HbA1c', amount: 550, status: 'paid', method: 'Cash' },
  { id: 'INV-2026-043', patient: 'Bharat Sahu', token: 17, items: 'OPD Consult', amount: 300, status: 'paid', method: 'UPI' },
  { id: 'INV-2026-044', patient: 'Mohan Gupta', token: 9, items: 'OPD Consult', amount: 300, status: 'pending', method: '—' },
  { id: 'INV-2026-045', patient: 'Sunita Bai', token: 11, items: 'OPD Consult', amount: 300, status: 'pending', method: '—' },
]

const STATUS_BADGE: Record<QueueStatus, { label: string; cls: string }> = {
  waiting: { label: 'Waiting', cls: 'bg-slate-100 text-slate-600' },
  checked_in: { label: 'Checked In', cls: 'bg-blue-100 text-blue-700' },
  with_doctor: { label: 'With Doctor', cls: 'bg-teal-100 text-teal-700' },
  completed: { label: 'Completed', cls: 'bg-emerald-100 text-emerald-700' },
  no_show: { label: 'No-Show', cls: 'bg-red-100 text-red-700' },
}

export default function ReceptionPanel() {
  const [tab, setTab] = useState('queue')
  const [queue, setQueue] = useState<QueuePatient[]>(INITIAL_QUEUE)
  const [callbacks, setCallbacks] = useState<CallbackRow[]>(INITIAL_CALLBACKS)
  const [invoices, setInvoices] = useState<InvoiceRow[]>(INITIAL_INVOICES)
  const [walkIn, setWalkIn] = useState({ name: '', age: '', gender: 'Male', phone: '', dept: 'General OPD', doctor: 'Dr. O.P. Nag' })
  const [registered, setRegistered] = useState<string | null>(null)

  // Payment selection for pending patients
  const [pendingPaymentToken, setPendingPaymentToken] = useState<number | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<'online' | 'cash'>('cash')

  // Vitals & Triage recording
  const [vitals, setVitals] = useState<VitalsRecord[]>([
    { token: 3, name: 'Anil Sharma', bp: '135/88', pulse: '78', spo2: '97', temp: '98.4', triage: 'amber', notes: 'Mild chest tightness on exertion', time: '09:15' },
  ])
  const [vForm, setVForm] = useState({ token: '', bp: '', pulse: '', spo2: '', temp: '', triage: 'green' as VitalsRecord['triage'], notes: '' })
  const [vitalsMsg, setVitalsMsg] = useState<string | null>(null)

  const queueOptions = queue.filter((q) => q.status !== 'completed' && q.status !== 'no_show')

  const saveVitals = () => {
    const target = queue.find((q) => q.token === Number(vForm.token))
    if (!target) {
      setVitalsMsg('Select a patient from today\'s queue to record vitals.')
      return
    }
    if (!vForm.bp || !vForm.pulse || !vForm.spo2 || !vForm.temp) {
      setVitalsMsg('Please fill BP, Pulse, SpO2 and Temperature.')
      return
    }
    const rec: VitalsRecord = {
      token: target.token,
      name: target.name,
      bp: vForm.bp,
      pulse: vForm.pulse,
      spo2: vForm.spo2,
      temp: vForm.temp,
      triage: vForm.triage,
      notes: vForm.notes,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setVitals((prev) => [rec, ...prev])
    setVitalsMsg(`Vitals recorded for ${target.name} (Token #${target.token}) — triage ${TRIAGE_LEVELS[rec.triage].label}.`)
    setVForm({ token: '', bp: '', pulse: '', spo2: '', temp: '', triage: 'green', notes: '' })
  }

  const vitalsForToken = (token: number) => vitals.find((v) => v.token === token)

  const activeQueue = queue.filter((q) => q.status !== 'completed' && q.status !== 'no_show')
  const nowServing = queue.find((q) => q.status === 'with_doctor')

  const stats = useMemo(() => ({
    seen: queue.filter((q) => q.status === 'completed').length,
    inQueue: activeQueue.length,
    revenue: invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + i.amount, 0),
  }), [queue, invoices, activeQueue])

  const nextToken = useMemo(() => Math.max(0, ...queue.map((q) => q.token)) + 2, [queue])

  const setStatus = (token: number, status: QueueStatus) => {
    setQueue((prev) => prev.map((q) => (q.token === token ? { ...q, status } : q)))
  }

  const collectPayment = (token: number) => {
    const patient = queue.find(q => q.token === token)
    if (!patient) return

    const method = paymentMethod
    setQueue((prev) => prev.map((q) => (q.token === token ? { ...q, payment: 'paid', paymentMethod: method } : q)))
    setInvoices((prev) => prev.map((inv) => (inv.token === token ? { ...inv, status: 'paid' as const, method: method === 'online' ? 'UPI' : 'Cash' } : inv)))
    setPendingPaymentToken(null)
    setPaymentMethod('cash')
  }

  const callNext = () => {
    const next = activeQueue.find((q) => q.status === 'checked_in')
    if (nowServing && next && nowServing.token !== next.token) setStatus(nowServing.token, 'completed')
    if (next) setStatus(next.token, 'with_doctor')
  }

  const markNoShow = () => {
    if (nowServing) setStatus(nowServing.token, 'no_show')
  }

  const registerWalkIn = () => {
    if (!walkIn.name || !walkIn.phone) return
    setQueue((prev) => [
      ...prev,
      {
        token: nextToken,
        name: walkIn.name,
        age: Number(walkIn.age) || 30,
        gender: walkIn.gender,
        phone: `${walkIn.phone.slice(0, 2)}••• ••${walkIn.phone.slice(-2)}`,
        dept: walkIn.dept,
        doctor: walkIn.doctor,
        fee: walkIn.doctor === 'Dr. Suman Nag' ? 500 : 300,
        status: 'waiting',
        payment: 'pending',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ])
    setInvoices((prev) => [...prev, {
      id: `INV-2026-${String(46 + prev.length - 5).padStart(3, '0')}`,
      patient: walkIn.name,
      token: nextToken,
      items: 'OPD Consult',
      amount: walkIn.doctor === 'Dr. Suman Nag' ? 500 : 300,
      status: 'pending',
      method: '—',
    }])
    setRegistered(`Token #${nextToken} issued to ${walkIn.name} · ${walkIn.doctor} · ${walkIn.dept}`)
    setWalkIn({ name: '', age: '', gender: 'Male', phone: '', dept: 'General OPD', doctor: 'Dr. O.P. Nag' })
  }

  const tabs = [
    { id: 'queue', label: "Today's OPD Queue" },
    { id: 'vitals', label: 'Vitals & Triage' },
    { id: 'register', label: 'Walk-in Registration' },
    { id: 'callbacks', label: 'Callback Requests' },
    { id: 'billing', label: 'Invoices & Billing' },
  ]

  return (
    <StaffShell
      role="reception"
      roleLabel="Reception"
      title="Reception Desk"
      subtitle="Manage check-ins, walk-ins, callbacks and daily billing."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === 'queue' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Patients Seen" value={stats.seen} accent="teal" />
            <StatCard label="In Queue" value={stats.inQueue} accent="blue" />
            <StatCard label="No-Shows" value={queue.filter((q) => q.status === 'no_show').length} accent="red" />
            <StatCard label="Revenue Today" value={`₹${stats.revenue.toLocaleString('en-IN')}`} />
          </div>

          <div className="bg-slate-900 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-teal-400 bg-teal-500/10 border border-teal-500/30 rounded-full px-3 py-1 whitespace-nowrap">
                Now Serving
              </span>
              {nowServing ? (
                <div className="flex items-center gap-3">
                  <span className="text-4xl font-black text-white">{nowServing.token}</span>
                  <div>
                    <p className="text-white font-bold text-sm">{nowServing.name}</p>
                    <p className="text-slate-400 text-xs">{nowServing.dept} · {nowServing.doctor}</p>
                  </div>
                </div>
              ) : (
                <p className="text-slate-400 text-sm font-medium">Call the next checked-in patient</p>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={callNext} className="bg-lime-500 hover:bg-lime-600 text-slate-950 text-xs font-bold px-4 py-2.5 rounded-lg flex items-center gap-2 transition">
                <SpeakerIcon size={14} /> Call Next
              </button>
              <button onClick={markNoShow} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold px-4 py-2.5 rounded-lg flex items-center gap-2 transition">
                <XMarkIcon size={14} /> No-Show
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">OPD Queue Board</h3>
              <p className="text-xs text-slate-400">Names visible at desk only — TV board shows tokens only</p>
            </div>
            <div className="divide-y divide-slate-100">
              {activeQueue.map((p) => (
                <div key={p.token} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50">
                  <div className="flex items-center gap-4">
                    <span className={`w-11 h-11 rounded-lg flex items-center justify-center font-black text-lg ${
                      p.status === 'with_doctor' ? 'bg-teal-600 text-white' : 'bg-slate-900 text-white'
                    }`}>
                      {p.token}
                    </span>
                    <div>
                      <p className="font-bold text-sm text-slate-900">
                        {p.name} <span className="text-slate-400 font-normal">· {p.age} · {p.gender} · {p.phone}</span>
                      </p>
                      <p className="text-xs text-slate-500">{p.dept} · {p.doctor} · Arrived {p.time}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.payment === 'pending' && (
                      pendingPaymentToken === p.token ? (
                        <div className="flex items-center gap-2">
                          <select
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value as 'online' | 'cash')}
                            className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                          >
                            <option value="cash">Cash</option>
                            <option value="online">Online (UPI)</option>
                          </select>
                          <button
                            onClick={() => collectPayment(p.token)}
                            className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-full hover:bg-emerald-100 transition"
                          >
                            Mark Paid
                          </button>
                          <button
                            onClick={() => { setPendingPaymentToken(null); setPaymentMethod('cash') }}
                            className="text-xs text-slate-500 hover:text-red-500"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setPendingPaymentToken(p.token); setPaymentMethod('cash') }}
                          className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-full hover:bg-amber-100 transition"
                        >
                          Pay ₹{p.fee}
                        </button>
                      )
                    )}
                    {p.status === 'waiting' && p.payment === 'paid' && (
                      <button onClick={() => setStatus(p.token, 'checked_in')} className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1.5 rounded-full hover:bg-blue-100 transition">
                        Check In
                      </button>
                    )}
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${STATUS_BADGE[p.status].cls}`}>
                      {STATUS_BADGE[p.status].label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'vitals' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center">
                  <ActivityIcon size={20} className="text-teal-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Record Vitals & Triage</h3>
                  <p className="text-xs text-slate-500">Enter measured BP, pulse, SpO2 & temperature — never assumed.</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Select Patient</label>
                <select value={vForm.token} onChange={(e) => setVForm({ ...vForm, token: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white outline-none">
                  <option value="">— Choose from today's queue —</option>
                  {queueOptions.map((q) => (
                    <option key={q.token} value={q.token}>#{q.token} · {q.name} · {q.dept}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">BP (mmHg)</label>
                  <input value={vForm.bp} onChange={(e) => setVForm({ ...vForm, bp: e.target.value })} placeholder="120/80" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Pulse (bpm)</label>
                  <input value={vForm.pulse} onChange={(e) => setVForm({ ...vForm, pulse: e.target.value })} placeholder="72" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">SpO2 (%)</label>
                  <input value={vForm.spo2} onChange={(e) => setVForm({ ...vForm, spo2: e.target.value })} placeholder="97" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Temp (°F)</label>
                  <input value={vForm.temp} onChange={(e) => setVForm({ ...vForm, temp: e.target.value })} placeholder="98.6" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 outline-none" />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">Triage Category</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['green', 'amber', 'red'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setVForm({ ...vForm, triage: t })}
                      className={`py-2.5 rounded-lg text-xs font-bold border transition ${
                        vForm.triage === t ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-slate-300 text-slate-500 hover:border-slate-400'
                      }`}
                    >
                      {TRIAGE_LEVELS[t].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Notes (optional)</label>
                <input value={vForm.notes} onChange={(e) => setVForm({ ...vForm, notes: e.target.value })} placeholder="e.g. dizziness on standing" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 outline-none" />
              </div>

              <button onClick={saveVitals} className="mt-5 w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition">
                <CheckCircleIcon size={16} /> Save Vitals & Triage
              </button>

              {vitalsMsg && (
                <p className={`mt-3 text-xs ${vitalsMsg.startsWith('Vitals recorded') ? 'text-emerald-700' : 'text-amber-700'}`}>{vitalsMsg}</p>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-900">Vitals Log Today</h3>
                <p className="text-xs text-slate-400">{vitals.length} patient(s) measured</p>
              </div>
              <div className="divide-y divide-slate-100">
                {vitals.length === 0 ? (
                  <div className="px-5 py-10 text-center text-sm text-slate-400">No vitals recorded yet.</div>
                ) : (
                  vitals.map((v, i) => (
                    <div key={i} className="px-5 py-3.5">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-sm text-slate-900">#{v.token} · {v.name}</p>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${TRIAGE_LEVELS[v.triage].cls}`}>
                          {TRIAGE_LEVELS[v.triage].label}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 mt-2 text-xs">
                        <div className="bg-slate-50 rounded-lg px-2 py-1.5"><span className="text-slate-400">BP</span><br /><span className="font-bold text-slate-800">{v.bp}</span></div>
                        <div className="bg-slate-50 rounded-lg px-2 py-1.5"><span className="text-slate-400">Pulse</span><br /><span className="font-bold text-slate-800">{v.pulse}</span></div>
                        <div className="bg-slate-50 rounded-lg px-2 py-1.5"><span className="text-slate-400">SpO2</span><br /><span className="font-bold text-slate-800">{v.spo2}%</span></div>
                        <div className="bg-slate-50 rounded-lg px-2 py-1.5"><span className="text-slate-400">Temp</span><br /><span className="font-bold text-slate-800">{v.temp}°F</span></div>
                      </div>
                      {v.notes && <p className="text-xs text-slate-500 mt-2">{v.notes}</p>}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'register' && (
        <div className="max-w-2xl space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center">
                <UserCheckIcon size={20} className="text-teal-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Register a walk-in patient</h3>
                <p className="text-xs text-slate-500">Next available token: <span className="font-black text-teal-600">#{nextToken}</span></p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Full Name</label>
                <input value={walkIn.name} onChange={(e) => setWalkIn({ ...walkIn, name: e.target.value })} placeholder="Patient name" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 focus:border-lime-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Phone</label>
                <input value={walkIn.phone} onChange={(e) => setWalkIn({ ...walkIn, phone: e.target.value })} placeholder="10-digit mobile" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 focus:border-lime-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Age</label>
                  <input value={walkIn.age} onChange={(e) => setWalkIn({ ...walkIn, age: e.target.value })} placeholder="e.g. 42" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-lime-500 focus:border-lime-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Gender</label>
                  <select value={walkIn.gender} onChange={(e) => setWalkIn({ ...walkIn, gender: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white outline-none">
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Department</label>
                <select value={walkIn.dept} onChange={(e) => setWalkIn({ ...walkIn, dept: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white outline-none">
                  {['General OPD', 'Cardiology', 'Diabetes', 'Asthma', 'Hypertension', 'Orthopedics', 'Dermatology'].map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Doctor</label>
                <select value={walkIn.doctor} onChange={(e) => setWalkIn({ ...walkIn, doctor: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white outline-none">
                  <option>Dr. O.P. Nag</option>
                  <option>Dr. Suman Nag</option>
                </select>
              </div>
            </div>
            <button onClick={registerWalkIn} className="mt-5 w-full bg-lime-500 hover:bg-lime-600 text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition">
              <CalendarIcon size={18} /> Issue Token & Register
            </button>
          </div>
          {registered && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
              <CheckCircleIcon size={20} className="text-emerald-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-bold text-emerald-900 text-sm">{registered}</p>
                <p className="text-xs text-emerald-700 mt-0.5">Patient now appears in today&apos;s OPD queue. An invoice has been created — collect the consultation fee at check-in.</p>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'callbacks' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <MapPinIcon size={18} className="text-teal-600" />
            <h3 className="font-bold text-slate-900">Public Callback Requests</h3>
            <span className="ml-auto text-xs font-bold text-slate-400">{callbacks.filter((c) => c.status === 'pending').length} pending</span>
          </div>
          <div className="divide-y divide-slate-100">
            {callbacks.map((cb) => (
              <div key={cb.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs">
                    {cb.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900">
                      {cb.name} <span className="text-slate-400 font-normal text-xs">· {cb.phone} · {cb.time}</span>
                    </p>
                    <p className="text-xs text-slate-500">{cb.reason} · {cb.dept}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {cb.status === 'pending' && (
                    <button onClick={() => setCallbacks((prev) => prev.map((c) => (c.id === cb.id ? { ...c, status: 'contacted' } : c)))} className="text-[11px] font-bold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1.5 rounded-full hover:bg-teal-100 transition">
                      Mark Contacted
                    </button>
                  )}
                  {cb.status === 'contacted' && (
                    <button onClick={() => setCallbacks((prev) => prev.map((c) => (c.id === cb.id ? { ...c, status: 'completed' } : c)))} className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-full hover:bg-blue-100 transition">
                      Complete
                    </button>
                  )}
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                    cb.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                    cb.status === 'contacted' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {cb.status.charAt(0).toUpperCase() + cb.status.slice(1)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'billing' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <StatCard label="Collected Today" value={`₹${invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + i.amount, 0).toLocaleString('en-IN')}`} accent="teal" />
            <StatCard label="Pending" value={`₹${invoices.filter((i) => i.status === 'pending').reduce((s, i) => s + i.amount, 0).toLocaleString('en-IN')}`} accent="red" />
            <StatCard label="Invoices Issued" value={invoices.length} />
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
              <ReceiptIcon size={18} className="text-teal-600" />
              <h3 className="font-bold text-slate-900">Invoices — {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <div key={inv.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50">
                  <div>
                    <p className="font-bold text-sm text-slate-900">
                      {inv.id} <span className="text-slate-400 font-normal">· {inv.patient} (#{inv.token})</span>
                    </p>
                    <p className="text-xs text-slate-500">{inv.items} · {inv.method}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-black text-slate-900">₹{inv.amount.toLocaleString('en-IN')}</span>
                    {inv.status === 'pending' ? (
                      <button onClick={() => setInvoices((prev) => prev.map((i) => (i.id === inv.id ? { ...i, status: 'paid', method: 'Cash' } : i)))} className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full hover:bg-emerald-100 transition">
                        Mark Paid
                      </button>
                    ) : (
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-700">PAID</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  )
}
