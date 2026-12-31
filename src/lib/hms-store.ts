'use client'

import { useEffect, useState } from 'react'

export type QueueStatus = 'waiting' | 'checked_in' | 'with_doctor' | 'completed' | 'no_show'

export interface PatientVitals {
  bp: string
  pulse: string
  spo2: string
  temp: string
  triage: 'green' | 'amber' | 'red'
  notes: string
  time: string
}

export interface HmsAppointment {
  id: string
  token: number
  name: string
  age: number
  gender: string
  phone: string
  dept: string
  doctor: string
  date: string
  time: string
  fee: number
  status: QueueStatus
  payment: 'pending' | 'paid' | 'online'
  paymentMethod?: 'online' | 'cash'
  reason?: string
  vitals?: PatientVitals
}

export interface HmsCallback {
  id: string
  name: string
  phone: string
  reason: string
  dept: string
  status: 'pending' | 'contacted' | 'completed'
  time: string
}

export interface HmsInvoice {
  id: string
  patient: string
  token: number
  items: string
  amount: number
  status: 'paid' | 'pending'
  method: string
  date: string
}

export interface HmsRxItem {
  name: string
  dosage: string
  frequency: string
  days: number
  pricePerUnit: number
  quantity: number
}

export interface HmsPrescription {
  id: string
  patient: string
  patientPhone: string
  doctor: string
  status: 'pending' | 'dispensed'
  issuedTime: string
  date: string
  notes: string
  items: HmsRxItem[]
}

export interface HmsLabOrder {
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
  findings?: string
}

export interface HmsLabReport {
  id: string
  orderId: string
  patientName: string
  serviceName: string
  category: string
  verifiedBy: string
  publishDate: string
  findings?: string
  downloadUrl: string
}

export interface HmsStockRow {
  id: string
  medicine: string
  batch: string
  expiry: string
  stock: number
  reorderPoint: number
  pricePerUnit: number
  status: 'in_stock' | 'low_stock' | 'critical'
}

export interface HmsAuditLog {
  ts: string
  actor: string
  action: string
  record: string
}

export interface HmsState {
  appointments: HmsAppointment[]
  callbacks: HmsCallback[]
  invoices: HmsInvoice[]
  prescriptions: HmsPrescription[]
  labOrders: HmsLabOrder[]
  labReports: HmsLabReport[]
  pharmacyStock: HmsStockRow[]
  auditLogs: HmsAuditLog[]
}

const STORAGE_KEY = 'jeevan_hms_ecosystem_v1'
const EVENT_NAME = 'jeevan-hms-state-updated'

function nowTimeStr(): string {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
}

function nowDateStr(): string {
  return new Date().toISOString().slice(0, 10)
}

function nowAuditTs(): string {
  const d = new Date()
  return `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 5)}`
}

export const INITIAL_HMS_STATE: HmsState = {
  appointments: [
    {
      id: 'APT-003',
      token: 3,
      name: 'Anil Sharma',
      age: 42,
      gender: 'Male',
      phone: '9876543218',
      dept: 'Cardiology',
      doctor: 'Dr. Suman Nag',
      date: '2026-12-31',
      time: '09:15 AM',
      fee: 500,
      status: 'with_doctor',
      payment: 'paid',
      paymentMethod: 'online',
      reason: 'Known case of Mild Hypertension (2 yrs). Chest tightness on exertion since 3 days.',
      vitals: { bp: '135/88', pulse: '78', spo2: '97', temp: '98.4', triage: 'amber', notes: 'Mild chest tightness on exertion', time: '09:15' },
    },
    {
      id: 'APT-005',
      token: 5,
      name: 'Ramesh Verma',
      age: 55,
      gender: 'Male',
      phone: '9424287612',
      dept: 'Diabetes',
      doctor: 'Dr. O.P. Nag',
      date: '2026-12-31',
      time: '09:32 AM',
      fee: 300,
      status: 'checked_in',
      payment: 'paid',
      paymentMethod: 'cash',
      reason: 'Type 2 Diabetes mellitus (6 yrs). Routine follow-up & HbA1c check.',
      vitals: { bp: '124/80', pulse: '72', spo2: '98', temp: '98.6', triage: 'green', notes: 'Routine follow-up', time: '09:32' },
    },
    {
      id: 'APT-007',
      token: 7,
      name: 'Kavita Singh',
      age: 34,
      gender: 'Female',
      phone: '9724450451',
      dept: 'Cardiology',
      doctor: 'Dr. Suman Nag',
      date: '2026-12-31',
      time: '09:40 AM',
      fee: 500,
      status: 'checked_in',
      payment: 'paid',
      paymentMethod: 'online',
      reason: 'Palpitations during evening hours. No prior cardiac history.',
      vitals: { bp: '118/76', pulse: '82', spo2: '99', temp: '98.8', triage: 'green', notes: 'Mild evening palpitations', time: '09:40' },
    },
    {
      id: 'APT-009',
      token: 9,
      name: 'Mohan Gupta',
      age: 61,
      gender: 'Male',
      phone: '9022443321',
      dept: 'Asthma',
      doctor: 'Dr. O.P. Nag',
      date: '2026-12-31',
      time: '09:48 AM',
      fee: 300,
      status: 'waiting',
      payment: 'pending',
      reason: 'Chronic Bronchial Asthma. Wheezing & nocturnal cough.',
      vitals: { bp: '130/84', pulse: '88', spo2: '95', temp: '99.1', triage: 'amber', notes: 'Nocturnal cough', time: '09:48' },
    },
    {
      id: 'APT-011',
      token: 11,
      name: 'Sunita Bai',
      age: 48,
      gender: 'Female',
      phone: '9912345519',
      dept: 'Orthopedics',
      doctor: 'Dr. O.P. Nag',
      date: '2026-12-31',
      time: '09:55 AM',
      fee: 300,
      status: 'waiting',
      payment: 'pending',
      reason: 'Knee joint pain for 2 weeks.',
    },
    {
      id: 'APT-015',
      token: 15,
      name: 'Lakshmi Devi',
      age: 67,
      gender: 'Female',
      phone: '9112345938',
      dept: 'Diabetes',
      doctor: 'Dr. O.P. Nag',
      date: '2026-12-31',
      time: '08:50 AM',
      fee: 300,
      status: 'completed',
      payment: 'paid',
      paymentMethod: 'cash',
      reason: 'Blood sugar review & medication refill.',
    },
  ],
  callbacks: [
    { id: 'cb1', name: 'Premlata Markam', phone: '9826100044', reason: 'Sonography appointment enquiry', dept: 'Radiology', status: 'pending', time: '09:12 AM' },
    { id: 'cb2', name: 'Dinesh Baghel', phone: '9753200081', reason: 'Pathology report collection', dept: 'Laboratory', status: 'pending', time: '08:47 AM' },
    { id: 'cb3', name: 'Shanti Netam', phone: '9165100009', reason: 'Follow-up booking with Dr. O.P. Nag', dept: 'Diabetes', status: 'contacted', time: 'Yesterday' },
  ],
  invoices: [
    { id: 'INV-2026-041', patient: 'Anil Sharma', token: 3, items: 'OPD Consult · ECG', amount: 800, status: 'paid', method: 'UPI', date: '2026-12-31' },
    { id: 'INV-2026-042', patient: 'Lakshmi Devi', token: 15, items: 'OPD Consult · HbA1c', amount: 550, status: 'paid', method: 'Cash', date: '2026-12-31' },
    { id: 'INV-2026-043', patient: 'Ramesh Verma', token: 5, items: 'OPD Consult', amount: 300, status: 'paid', method: 'Cash', date: '2026-12-31' },
    { id: 'INV-2026-044', patient: 'Mohan Gupta', token: 9, items: 'OPD Consult', amount: 300, status: 'pending', method: '—', date: '2026-12-31' },
    { id: 'INV-2026-045', patient: 'Sunita Bai', token: 11, items: 'OPD Consult', amount: 300, status: 'pending', method: '—', date: '2026-12-31' },
  ],
  prescriptions: [
    {
      id: 'RX-2026-041',
      patient: 'Anil Sharma',
      patientPhone: '9876543218',
      doctor: 'Dr. Suman Nag',
      status: 'pending',
      issuedTime: '09:25 AM',
      date: '2026-12-31',
      notes: 'Keep blood pressure under 130/80. Low-salt diet & 20 min daily walk.',
      items: [
        { name: 'Tab. Telmisartan 40mg', dosage: '40mg', frequency: 'OD (Morning)', days: 30, pricePerUnit: 12, quantity: 30 },
        { name: 'Tab. Atorvastatin 10mg', dosage: '10mg', frequency: 'HS (Night)', days: 30, pricePerUnit: 28, quantity: 30 },
        { name: 'Tab. Aspirin 75mg', dosage: '75mg', frequency: 'OD (Afternoon)', days: 30, pricePerUnit: 2, quantity: 30 },
      ],
    },
    {
      id: 'RX-2026-042',
      patient: 'Ramesh Verma',
      patientPhone: '9424287612',
      doctor: 'Dr. O.P. Nag',
      status: 'pending',
      issuedTime: '10:02 AM',
      date: '2026-12-31',
      notes: 'Monitor fasting blood sugar twice a week.',
      items: [
        { name: 'Tab. Metformin 500mg', dosage: '500mg', frequency: 'BID (Before meals)', days: 30, pricePerUnit: 3, quantity: 60 },
        { name: 'Insulin Glargine 100u/ml (Vial)', dosage: '10u SC', frequency: 'Once daily (Before bed)', days: 30, pricePerUnit: 450, quantity: 1 },
      ],
    },
    {
      id: 'RX-2026-038',
      patient: 'Mohan Gupta',
      patientPhone: '9022443321',
      doctor: 'Dr. O.P. Nag',
      status: 'dispensed',
      issuedTime: '08:40 AM',
      date: '2026-12-31',
      notes: 'Avoid cold air exposure and dust.',
      items: [
        { name: 'Tab. Amlodipine 5mg', dosage: '5mg', frequency: 'OD', days: 30, pricePerUnit: 4, quantity: 30 },
      ],
    },
  ],
  labOrders: [
    {
      id: 'LAB-2026-081',
      patientName: 'Anil Sharma',
      patientPhone: '9876543218',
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
      patientPhone: '9826100044',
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
      patientPhone: '9424287612',
      doctorName: 'Dr. O.P. Nag',
      serviceName: 'Glycated Hemoglobin (HbA1c)',
      category: 'Pathology',
      requiresFormF: false,
      formFVerified: false,
      status: 'processing',
      orderTime: '10:05 AM',
    },
  ],
  labReports: [
    {
      id: 'REP-901',
      orderId: 'LAB-2026-078',
      patientName: 'Anil Sharma',
      serviceName: 'Chest X-Ray PA View',
      category: 'Radiology',
      verifiedBy: 'Dr. R.K. Patel (Radiologist)',
      publishDate: '2026-12-30 08:45 AM',
      findings: 'Lung fields clear. Normal cardiothoracic ratio.',
      downloadUrl: '#',
    },
    {
      id: 'REP-902',
      orderId: 'LAB-2026-079',
      patientName: 'Lakshmi Devi',
      serviceName: 'Lipid Profile Complete',
      category: 'Pathology',
      verifiedBy: 'Dr. A. Minj (Pathologist)',
      publishDate: '2026-12-30 09:10 AM',
      findings: 'Total Cholesterol 192 mg/dL, HDL 48 mg/dL, LDL 112 mg/dL.',
      downloadUrl: '#',
    },
  ],
  pharmacyStock: [
    { id: 's1', medicine: 'Tab. Telmisartan 40mg', batch: 'TL-40-0924', expiry: '2027-09-15', stock: 240, reorderPoint: 50, pricePerUnit: 12, status: 'in_stock' },
    { id: 's2', medicine: 'Tab. Atorvastatin 10mg', batch: 'AT-10-0824', expiry: '2027-08-22', stock: 120, reorderPoint: 40, pricePerUnit: 28, status: 'in_stock' },
    { id: 's3', medicine: 'Tab. Metformin 500mg', batch: 'MF-500-1223', expiry: '2027-12-01', stock: 38, reorderPoint: 100, pricePerUnit: 3, status: 'critical' },
    { id: 's4', medicine: 'Insulin Glargine 100u/ml', batch: 'IG-100-1124', expiry: '2026-08-10', stock: 18, reorderPoint: 15, pricePerUnit: 450, status: 'low_stock' },
    { id: 's5', medicine: 'Salbutamol Inhaler 200mcg', batch: 'SB-200-0624', expiry: '2026-11-30', stock: 12, reorderPoint: 10, pricePerUnit: 280, status: 'low_stock' },
    { id: 's6', medicine: 'Tab. Aspirin 75mg', batch: 'AS-75-1024', expiry: '2028-02-05', stock: 450, reorderPoint: 100, pricePerUnit: 2, status: 'in_stock' },
    { id: 's7', medicine: 'Tab. Prednisolone 10mg', batch: 'PD-10-0525', expiry: '2027-03-18', stock: 28, reorderPoint: 30, pricePerUnit: 2, status: 'low_stock' },
  ],
  auditLogs: [
    { ts: '2026-12-31 09:42', actor: 'lab-admin', action: 'verify_form_f', record: 'DO-1042' },
    { ts: '2026-12-31 09:30', actor: 'reception', action: 'create_invoice', record: 'INV-2026-041' },
    { ts: '2026-12-31 09:25', actor: 'doctor', action: 'prescription_issue', record: 'RX-2026-041' },
    { ts: '2026-12-30 17:12', actor: 'admin', action: 'update_clinic_settings', record: 'settings' },
  ],
}

export function loadHmsState(): HmsState {
  if (typeof window === 'undefined') return INITIAL_HMS_STATE
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL_HMS_STATE
    const parsed = JSON.parse(raw) as Partial<HmsState>
    return {
      appointments: parsed.appointments ?? INITIAL_HMS_STATE.appointments,
      callbacks: parsed.callbacks ?? INITIAL_HMS_STATE.callbacks,
      invoices: parsed.invoices ?? INITIAL_HMS_STATE.invoices,
      prescriptions: parsed.prescriptions ?? INITIAL_HMS_STATE.prescriptions,
      labOrders: parsed.labOrders ?? INITIAL_HMS_STATE.labOrders,
      labReports: parsed.labReports ?? INITIAL_HMS_STATE.labReports,
      pharmacyStock: parsed.pharmacyStock ?? INITIAL_HMS_STATE.pharmacyStock,
      auditLogs: parsed.auditLogs ?? INITIAL_HMS_STATE.auditLogs,
    }
  } catch {
    return INITIAL_HMS_STATE
  }
}

export function saveHmsState(state: HmsState): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  window.dispatchEvent(new CustomEvent(EVENT_NAME))
}

export function mutateHmsState(updater: (prev: HmsState) => HmsState): HmsState {
  const prev = loadHmsState()
  const next = updater(prev)
  saveHmsState(next)
  return next
}

export function useHmsState(): HmsState {
  const [state, setState] = useState<HmsState>(INITIAL_HMS_STATE)

  useEffect(() => {
    const sync = () => setState(loadHmsState())
    sync()
    window.addEventListener(EVENT_NAME, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT_NAME, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  return state
}

/* ---------- ECOSYSTEM WORKFLOW ACTIONS ---------- */

export function addAppointmentToStore(input: {
  name: string
  age: number
  gender: string
  phone: string
  dept: string
  doctor: string
  date?: string
  reason?: string
  tokenNumber?: number
  status?: QueueStatus
}): HmsAppointment {
  let created!: HmsAppointment
  mutateHmsState((prev) => {
    const maxToken = prev.appointments.reduce((m, a) => Math.max(m, a.token), 0)
    const token = input.tokenNumber ?? maxToken + 2
    const fee = input.doctor.includes('Suman') ? 500 : 300
    created = {
      id: `APT-${String(token).padStart(3, '0')}`,
      token,
      name: input.name,
      age: input.age || 30,
      gender: input.gender || 'Male',
      phone: input.phone || '—',
      dept: input.dept || 'General OPD',
      doctor: input.doctor || 'Dr. O.P. Nag',
      date: input.date || nowDateStr(),
      time: nowTimeStr(),
      fee,
      status: input.status ?? 'waiting',
      payment: 'pending',
      reason: input.reason || '',
    }
    const invoice: HmsInvoice = {
      id: `INV-${nowDateStr().slice(0, 4)}-${String(prev.invoices.length + 41).padStart(3, '0')}`,
      patient: created.name,
      token: created.token,
      items: `OPD Consult (${created.dept})`,
      amount: fee,
      status: 'pending',
      method: '—',
      date: created.date,
    }
    return {
      ...prev,
      appointments: [...prev.appointments, created],
      invoices: [invoice, ...prev.invoices],
      auditLogs: [
        { ts: nowAuditTs(), actor: 'booking', action: 'book_opd_token', record: `Token #${token} · ${created.name}` },
        ...prev.auditLogs,
      ],
    }
  })
  return created
}

export function addCallbackToStore(input: { name: string; phone: string; reason: string; dept?: string }): void {
  mutateHmsState((prev) => ({
    ...prev,
    callbacks: [
      {
        id: `cb-${Date.now()}`,
        name: input.name,
        phone: input.phone,
        reason: input.reason || 'General callback enquiry',
        dept: input.dept || 'General OPD',
        status: 'pending',
        time: nowTimeStr(),
      },
      ...prev.callbacks,
    ],
    auditLogs: [
      { ts: nowAuditTs(), actor: 'public', action: 'callback_request', record: input.name },
      ...prev.auditLogs,
    ],
  }))
}

export function updateAppointmentStatusInStore(token: number, status: QueueStatus, actor = 'reception'): void {
  mutateHmsState((prev) => ({
    ...prev,
    appointments: prev.appointments.map((a) => (a.token === token ? { ...a, status } : a)),
    auditLogs: [
      { ts: nowAuditTs(), actor, action: `token_${status}`, record: `Token #${token}` },
      ...prev.auditLogs,
    ],
  }))
}

export function collectPaymentInStore(token: number, method: 'online' | 'cash'): void {
  mutateHmsState((prev) => {
    const patient = prev.appointments.find((a) => a.token === token)
    if (!patient) return prev
    const hasInvoice = prev.invoices.some((inv) => inv.token === token)
    const updatedInvoices: HmsInvoice[] = hasInvoice
      ? prev.invoices.map((inv) =>
          inv.token === token ? { ...inv, status: 'paid', method: method === 'online' ? 'UPI' : 'Cash' } : inv,
        )
      : [
          {
            id: `INV-${nowDateStr().slice(0, 4)}-${String(prev.invoices.length + 41).padStart(3, '0')}`,
            patient: patient.name,
            token: patient.token,
            items: 'OPD Consult',
            amount: patient.fee,
            status: 'paid',
            method: method === 'online' ? 'UPI' : 'Cash',
            date: nowDateStr(),
          },
          ...prev.invoices,
        ]
    return {
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.token === token ? { ...a, payment: 'paid', paymentMethod: method } : a,
      ),
      invoices: updatedInvoices,
      auditLogs: [
        { ts: nowAuditTs(), actor: 'reception', action: 'collect_payment', record: `Token #${token} (${method})` },
        ...prev.auditLogs,
      ],
    }
  })
}

export function saveVitalsInStore(token: number, vitals: PatientVitals): void {
  mutateHmsState((prev) => ({
    ...prev,
    appointments: prev.appointments.map((a) => (a.token === token ? { ...a, vitals } : a)),
    auditLogs: [
      { ts: nowAuditTs(), actor: 'nurse', action: 'record_vitals', record: `Token #${token} (${vitals.triage})` },
      ...prev.auditLogs,
    ],
  }))
}

export function updateCallbackStatusInStore(id: string, status: HmsCallback['status']): void {
  mutateHmsState((prev) => ({
    ...prev,
    callbacks: prev.callbacks.map((c) => (c.id === id ? { ...c, status } : c)),
  }))
}

export function releaseConsultationInStore(input: {
  token: number
  patientName: string
  patientPhone: string
  doctorName: string
  diagnosis: string
  notes: string
  rxItems: Array<{ name: string; dosage: string; frequency: string; duration: string }>
  labOrders: Array<{ testName: string; category: 'Radiology' | 'Pathology' | 'Cardiology'; requiresFormF: boolean; price: number }>
}): void {
  mutateHmsState((prev) => {
    const newRx: HmsPrescription | null =
      input.rxItems.length > 0
        ? {
            id: `RX-${nowDateStr().slice(0, 4)}-${String(prev.prescriptions.length + 41).padStart(3, '0')}`,
            patient: input.patientName,
            patientPhone: input.patientPhone,
            doctor: input.doctorName,
            status: 'pending',
            issuedTime: nowTimeStr(),
            date: nowDateStr(),
            notes: `${input.diagnosis}. ${input.notes}`.trim(),
            items: input.rxItems.map((r) => {
              const days = parseInt(r.duration, 10) || 7
              return {
                name: `${r.name} ${r.dosage}`.trim(),
                dosage: r.dosage,
                frequency: r.frequency,
                days,
                pricePerUnit: 12,
                quantity: Math.max(1, days),
              }
            }),
          }
        : null

    const newLabOrders: HmsLabOrder[] = input.labOrders.map((o, idx) => ({
      id: `LAB-${nowDateStr().slice(0, 4)}-${String(prev.labOrders.length + 81 + idx).padStart(3, '0')}`,
      patientName: input.patientName,
      patientPhone: input.patientPhone,
      doctorName: input.doctorName,
      serviceName: o.testName,
      category: o.category,
      requiresFormF: o.requiresFormF,
      formFVerified: false,
      status: 'pending',
      orderTime: nowTimeStr(),
    }))

    const labTotal = input.labOrders.reduce((s, o) => s + o.price, 0)
    const newLabInvoice: HmsInvoice | null =
      labTotal > 0
        ? {
            id: `INV-${nowDateStr().slice(0, 4)}-${String(prev.invoices.length + 42).padStart(3, '0')}`,
            patient: input.patientName,
            token: input.token,
            items: input.labOrders.map((o) => o.testName).join(' · '),
            amount: labTotal,
            status: 'pending',
            method: '—',
            date: nowDateStr(),
          }
        : null

    return {
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.token === input.token ? { ...a, status: 'completed' } : a,
      ),
      prescriptions: newRx ? [newRx, ...prev.prescriptions] : prev.prescriptions,
      labOrders: [...newLabOrders, ...prev.labOrders],
      invoices: newLabInvoice ? [newLabInvoice, ...prev.invoices] : prev.invoices,
      auditLogs: [
        {
          ts: nowAuditTs(),
          actor: 'doctor',
          action: 'release_consultation',
          record: `Token #${input.token} · ${input.rxItems.length} Rx · ${newLabOrders.length} Lab`,
        },
        ...prev.auditLogs,
      ],
    }
  })
}

export function verifyFormFInStore(orderId: string, formFRef: string): void {
  mutateHmsState((prev) => ({
    ...prev,
    labOrders: prev.labOrders.map((o) =>
      o.id === orderId ? { ...o, formFVerified: true, formFRef, status: 'processing' } : o,
    ),
    auditLogs: [
      { ts: nowAuditTs(), actor: 'lab-admin', action: 'verify_form_f', record: `${orderId} (${formFRef})` },
      ...prev.auditLogs,
    ],
  }))
}

export function updateLabOrderStatusInStore(orderId: string, status: HmsLabOrder['status']): void {
  mutateHmsState((prev) => ({
    ...prev,
    labOrders: prev.labOrders.map((o) => (o.id === orderId ? { ...o, status } : o)),
  }))
}

export function publishLabReportInStore(orderId: string, verifiedBy: string, findings: string): HmsLabReport | null {
  let created: HmsLabReport | null = null
  mutateHmsState((prev) => {
    const order = prev.labOrders.find((o) => o.id === orderId)
    if (!order) return prev
    created = {
      id: `REP-${903 + prev.labReports.length}`,
      orderId: order.id,
      patientName: order.patientName,
      serviceName: order.serviceName,
      category: order.category,
      verifiedBy,
      publishDate: `${nowDateStr()} ${nowTimeStr()}`,
      findings: findings || 'Normal study. Reviewed by clinical specialist.',
      downloadUrl: '#',
    }
    return {
      ...prev,
      labOrders: prev.labOrders.map((o) =>
        o.id === orderId ? { ...o, status: 'completed', findings: created?.findings } : o,
      ),
      labReports: [created, ...prev.labReports],
      auditLogs: [
        { ts: nowAuditTs(), actor: 'lab', action: 'publish_report', record: `${created.id} · ${order.patientName}` },
        ...prev.auditLogs,
      ],
    }
  })
  return created
}

export function dispensePrescriptionInStore(rxId: string): void {
  mutateHmsState((prev) => {
    const rx = prev.prescriptions.find((p) => p.id === rxId)
    if (!rx || rx.status === 'dispensed') return prev
    const amount = rx.items.reduce((sum, i) => sum + i.pricePerUnit * i.quantity, 0)
    const updatedStock: HmsStockRow[] = prev.pharmacyStock.map((s) => {
      const matched = rx.items.find(
        (i) =>
          s.medicine.toLowerCase().includes(i.name.split(' ')[0].toLowerCase()) ||
          i.name.toLowerCase().includes((s.medicine.split(' ')[1] || '').toLowerCase()),
      )
      if (!matched) return s
      const newStock = Math.max(0, s.stock - matched.quantity)
      const status: HmsStockRow['status'] =
        newStock <= s.reorderPoint * 0.5 ? 'critical' : newStock <= s.reorderPoint ? 'low_stock' : 'in_stock'
      return { ...s, stock: newStock, status }
    })
    const pharmInvoice: HmsInvoice = {
      id: `INV-${nowDateStr().slice(0, 4)}-${String(prev.invoices.length + 45).padStart(3, '0')}`,
      patient: rx.patient,
      token: 0,
      items: `Pharmacy Rx (${rx.id})`,
      amount,
      status: 'paid',
      method: 'Cash/UPI',
      date: nowDateStr(),
    }
    return {
      ...prev,
      prescriptions: prev.prescriptions.map((p) => (p.id === rxId ? { ...p, status: 'dispensed' } : p)),
      pharmacyStock: updatedStock,
      invoices: [pharmInvoice, ...prev.invoices],
      auditLogs: [
        { ts: nowAuditTs(), actor: 'pharmacy', action: 'dispense_rx', record: `${rx.id} · ₹${amount}` },
        ...prev.auditLogs,
      ],
    }
  })
}

export function restockMedicineInStore(stockId: string, addQty = 100): void {
  mutateHmsState((prev) => ({
    ...prev,
    pharmacyStock: prev.pharmacyStock.map((s) =>
      s.id === stockId ? { ...s, stock: s.stock + addQty, status: 'in_stock' } : s,
    ),
    auditLogs: [
      { ts: nowAuditTs(), actor: 'pharmacy', action: 'restock_inventory', record: `${stockId} (+${addQty})` },
      ...prev.auditLogs,
    ],
  }))
}
