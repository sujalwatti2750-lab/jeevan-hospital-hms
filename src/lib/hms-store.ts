'use client'

import { useEffect, useState } from 'react'

export type QueueStatus = 'waiting' | 'checked_in' | 'with_doctor' | 'completed' | 'no_show' | 'cancelled'

export interface PatientAccount {
  id: string
  username: string
  fullName: string
  mobile: string
  dob: string
  age: number
  gender: string
  address: string
  email?: string
  createdAt: string
}

export interface ActiveSession {
  role: 'patient' | 'doctor' | 'nurse' | 'receptionist' | 'pharmacist' | 'admin'
  id: string
  name: string
  mobile?: string
  meta?: string
}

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
  patientPhone?: string
  token: number
  items: string
  amount: number
  status: 'paid' | 'pending' | 'cancelled'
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
  patientPhone?: string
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

export interface HmsStockEntry {
  id: string
  stockId: string
  medicine: string
  batch: string
  expiry: string
  quantityAdded: number
  pricePerUnit: number
  entryDate: string
  entryTime: string
  enteredByStaffId: string
  enteredByName: string
  type: 'new' | 'restock'
}

export interface HmsAdmission {
  id: string
  name: string
  age: number
  gender: string
  dept: string
  doctor: string
  bed: string
  admittedOn: string
  status: 'admitted' | 'critical' | 'stable' | 'discharged'
}

export interface HmsFeedback {
  id: string
  appointmentId: string
  patientName: string
  patientPhone: string
  doctor: string
  rating: number
  facilityRating: number
  comment: string
  date: string
}

export interface HmsBroadcast {
  id: string
  sender: string
  message: string
  sentAt: string
}

export interface HmsClinicSettings {
  hospitalName: string
  email: string
  phone1: string
  phone2: string
  emergency24x7: boolean
}

export interface HmsAuditLog {
  ts: string
  actor: string
  action: string
  record: string
}

export interface HmsState {
  patients: PatientAccount[]
  appointments: HmsAppointment[]
  callbacks: HmsCallback[]
  invoices: HmsInvoice[]
  prescriptions: HmsPrescription[]
  labOrders: HmsLabOrder[]
  labReports: HmsLabReport[]
  pharmacyStock: HmsStockRow[]
  stockEntries: HmsStockEntry[]
  admissions: HmsAdmission[]
  feedbacks: HmsFeedback[]
  broadcasts: HmsBroadcast[]
  departments: string[]
  clinicSettings: HmsClinicSettings
  auditLogs: HmsAuditLog[]
}

const STORAGE_KEY = 'jeevan_hms_ecosystem_v2'
const SESSION_KEY = 'jeevan_hms_active_session_v2'
const EVENT_NAME = 'jeevan-hms-state-updated'
const SESSION_EVENT_NAME = 'jeevan-hms-session-updated'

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

export function calcAgeFromDob(dob: string): number {
  if (!dob) return 0
  const birth = new Date(dob)
  if (Number.isNaN(birth.getTime())) return 0
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return Math.max(0, age)
}

export const DEFAULT_DEPARTMENTS: string[] = [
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

export const DEFAULT_CLINIC_SETTINGS: HmsClinicSettings = {
  hospitalName: 'Jeevan Hospital',
  email: '',
  phone1: '7974503182',
  phone2: '9509643085',
  emergency24x7: true,
}

export const INITIAL_HMS_STATE: HmsState = {
  patients: [],
  appointments: [],
  callbacks: [],
  invoices: [],
  prescriptions: [],
  labOrders: [],
  labReports: [],
  pharmacyStock: [],
  stockEntries: [],
  admissions: [],
  feedbacks: [],
  broadcasts: [],
  departments: DEFAULT_DEPARTMENTS,
  clinicSettings: DEFAULT_CLINIC_SETTINGS,
  auditLogs: [],
}

export function loadHmsState(): HmsState {
  if (typeof window === 'undefined') return INITIAL_HMS_STATE
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL_HMS_STATE
    const parsed = JSON.parse(raw) as Partial<HmsState>
    return {
      patients: parsed.patients ?? [],
      appointments: parsed.appointments ?? [],
      callbacks: parsed.callbacks ?? [],
      invoices: parsed.invoices ?? [],
      prescriptions: parsed.prescriptions ?? [],
      labOrders: parsed.labOrders ?? [],
      labReports: parsed.labReports ?? [],
      pharmacyStock: parsed.pharmacyStock ?? [],
      stockEntries: parsed.stockEntries ?? [],
      admissions: parsed.admissions ?? [],
      feedbacks: parsed.feedbacks ?? [],
      broadcasts: parsed.broadcasts ?? [],
      departments: parsed.departments && parsed.departments.length > 0 ? parsed.departments : DEFAULT_DEPARTMENTS,
      clinicSettings: parsed.clinicSettings ?? DEFAULT_CLINIC_SETTINGS,
      auditLogs: parsed.auditLogs ?? [],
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

/* ---------- SESSION MANAGEMENT ---------- */

export function loadActiveSession(): ActiveSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw) as ActiveSession
  } catch {
    return null
  }
}

export function setActiveSession(session: ActiveSession): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  window.dispatchEvent(new CustomEvent(SESSION_EVENT_NAME))
}

export function clearActiveSession(): void {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(SESSION_KEY)
  window.dispatchEvent(new CustomEvent(SESSION_EVENT_NAME))
}

export function useActiveSession(): { session: ActiveSession | null; ready: boolean } {
  const [session, setSession] = useState<ActiveSession | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const sync = () => {
      setSession(loadActiveSession())
      setReady(true)
    }
    sync()
    window.addEventListener(SESSION_EVENT_NAME, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(SESSION_EVENT_NAME, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  return { session, ready }
}

/* ---------- PATIENT ACCOUNTS ---------- */

export function registerPatientAccount(input: {
  fullName: string
  mobile: string
  dob: string
  gender: string
  address: string
}): { account: PatientAccount; error?: string } {
  const cleanMobile = input.mobile.replace(/\D/g, '')
  const existing = loadHmsState().patients.find((p) => p.mobile === cleanMobile)
  if (existing) {
    setActiveSession({
      role: 'patient',
      id: existing.id,
      name: existing.fullName,
      mobile: existing.mobile,
      meta: `${existing.gender.charAt(0)}-${existing.age}`,
    })
    return { account: existing }
  }

  const username = `${input.fullName.trim().replace(/\s+/g, '').toLowerCase()}-${cleanMobile.slice(-5)}`
  let created!: PatientAccount
  mutateHmsState((prev) => {
    const age = calcAgeFromDob(input.dob)
    created = {
      id: `PAT-${String(prev.patients.length + 1).padStart(3, '0')}`,
      username,
      fullName: input.fullName.trim(),
      mobile: cleanMobile,
      dob: input.dob,
      age,
      gender: input.gender,
      address: input.address.trim(),
      createdAt: nowDateStr(),
    }
    return {
      ...prev,
      patients: [created, ...prev.patients],
      auditLogs: [
        { ts: nowAuditTs(), actor: 'patient', action: 'register_account', record: `${created.id} · ${created.fullName}` },
        ...prev.auditLogs,
      ],
    }
  })

  setActiveSession({
    role: 'patient',
    id: created.id,
    name: created.fullName,
    mobile: created.mobile,
    meta: `${created.gender.charAt(0)}-${created.age}`,
  })
  return { account: created }
}

export function signInPatientByMobile(mobile: string): PatientAccount | null {
  const cleanMobile = mobile.replace(/\D/g, '')
  if (cleanMobile.length !== 10) return null
  const state = loadHmsState()
  const found = state.patients.find((p) => p.mobile === cleanMobile)
  if (!found) return null
  setActiveSession({
    role: 'patient',
    id: found.id,
    name: found.fullName,
    mobile: found.mobile,
    meta: `${found.gender.charAt(0)}-${found.age}`,
  })
  return found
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
  time?: string
  reason?: string
  tokenNumber?: number
  status?: QueueStatus
}): HmsAppointment {
  let created!: HmsAppointment
  mutateHmsState((prev) => {
    const maxToken = prev.appointments.reduce((m, a) => Math.max(m, a.token), 0)
    const token = input.tokenNumber ?? maxToken + 1
    const fee = input.doctor.includes('Suman') ? 500 : 300
    const cleanPhone = (input.phone || '').replace(/\D/g, '') || input.phone || '—'
    created = {
      id: `APT-${Date.now()}-${token}`,
      token,
      name: input.name,
      age: input.age || 30,
      gender: input.gender || 'Male',
      phone: cleanPhone,
      dept: input.dept || 'General OPD',
      doctor: input.doctor || 'Dr. O.P. Nag',
      date: input.date || nowDateStr(),
      time: input.time || nowTimeStr(),
      fee,
      status: input.status ?? 'waiting',
      payment: 'pending',
      reason: input.reason || '',
    }
    const invoice: HmsInvoice = {
      id: `INV-${nowDateStr().slice(0, 4)}-${String(prev.invoices.length + 1).padStart(3, '0')}`,
      patient: created.name,
      patientPhone: cleanPhone,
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

export function cancelAppointmentInStore(appointmentId: string, actor = 'patient'): void {
  mutateHmsState((prev) => {
    const target = prev.appointments.find((a) => a.id === appointmentId)
    if (!target) return prev
    return {
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === appointmentId ? { ...a, status: 'cancelled' } : a,
      ),
      invoices: prev.invoices.map((inv) =>
        inv.token === target.token && inv.status === 'pending'
          ? { ...inv, status: 'cancelled' }
          : inv,
      ),
      auditLogs: [
        { ts: nowAuditTs(), actor, action: 'cancel_appointment', record: `Token #${target.token} · ${target.name}` },
        ...prev.auditLogs,
      ],
    }
  })
}

export function payInvoiceInStore(invoiceId: string, method = 'UPI', actor = 'patient'): void {
  mutateHmsState((prev) => {
    const target = prev.invoices.find((i) => i.id === invoiceId)
    if (!target) return prev
    return {
      ...prev,
      invoices: prev.invoices.map((i) =>
        i.id === invoiceId ? { ...i, status: 'paid', method } : i,
      ),
      appointments: target.token
        ? prev.appointments.map((a) =>
            a.token === target.token ? { ...a, payment: 'paid', paymentMethod: 'online' } : a,
          )
        : prev.appointments,
      auditLogs: [
        { ts: nowAuditTs(), actor, action: 'pay_invoice', record: `${invoiceId} · ₹${target.amount} (${method})` },
        ...prev.auditLogs,
      ],
    }
  })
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
            id: `INV-${nowDateStr().slice(0, 4)}-${String(prev.invoices.length + 1).padStart(3, '0')}`,
            patient: patient.name,
            patientPhone: patient.phone,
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
    const cleanPhone = (input.patientPhone || '').replace(/\D/g, '') || input.patientPhone
    const newRx: HmsPrescription | null =
      input.rxItems.length > 0
        ? {
            id: `RX-${nowDateStr().slice(0, 4)}-${String(prev.prescriptions.length + 1).padStart(3, '0')}`,
            patient: input.patientName,
            patientPhone: cleanPhone,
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
      id: `LAB-${nowDateStr().slice(0, 4)}-${String(prev.labOrders.length + 1 + idx).padStart(3, '0')}`,
      patientName: input.patientName,
      patientPhone: cleanPhone,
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
            id: `INV-${nowDateStr().slice(0, 4)}-${String(prev.invoices.length + 1).padStart(3, '0')}`,
            patient: input.patientName,
            patientPhone: cleanPhone,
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
      id: `REP-${String(prev.labReports.length + 1).padStart(3, '0')}`,
      orderId: order.id,
      patientName: order.patientName,
      patientPhone: order.patientPhone,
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
      id: `INV-${nowDateStr().slice(0, 4)}-${String(prev.invoices.length + 1).padStart(3, '0')}`,
      patient: rx.patient,
      patientPhone: rx.patientPhone,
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

export function restockMedicineInStore(
  stockId: string,
  addQty = 100,
  actorMeta?: { staffId: string; staffName: string },
): void {
  mutateHmsState((prev) => {
    const target = prev.pharmacyStock.find((s) => s.id === stockId)
    if (!target) return prev
    const enteredByStaffId = actorMeta?.staffId || 'unknown'
    const enteredByName = actorMeta?.staffName || 'Pharmacy'
    const entry: HmsStockEntry = {
      id: `STKE-${Date.now()}`,
      stockId: target.id,
      medicine: target.medicine,
      batch: target.batch,
      expiry: target.expiry,
      quantityAdded: addQty,
      pricePerUnit: target.pricePerUnit,
      entryDate: nowDateStr(),
      entryTime: nowTimeStr(),
      enteredByStaffId,
      enteredByName,
      type: 'restock',
    }
    return {
      ...prev,
      pharmacyStock: prev.pharmacyStock.map((s) => {
        if (s.id !== stockId) return s
        const nextQty = s.stock + addQty
        const nextStatus: HmsStockRow['status'] =
          nextQty <= s.reorderPoint * 0.5 ? 'critical' : nextQty <= s.reorderPoint ? 'low_stock' : 'in_stock'
        return { ...s, stock: nextQty, status: nextStatus }
      }),
      stockEntries: [entry, ...prev.stockEntries],
      auditLogs: [
        {
          ts: nowAuditTs(),
          actor: `${enteredByName} (${enteredByStaffId})`,
          action: 'restock_inventory',
          record: `${target.medicine} (+${addQty}) · Batch ${target.batch}`,
        },
        ...prev.auditLogs,
      ],
    }
  })
}

export function addStockItemInStore(input: {
  medicine: string
  batch: string
  expiry: string
  stock: number
  reorderPoint: number
  pricePerUnit: number
  entryDate?: string
  enteredByStaffId?: string
  enteredByName?: string
}): void {
  mutateHmsState((prev) => {
    const status: HmsStockRow['status'] =
      input.stock <= input.reorderPoint * 0.5
        ? 'critical'
        : input.stock <= input.reorderPoint
          ? 'low_stock'
          : 'in_stock'
    const row: HmsStockRow = {
      id: `STK-${Date.now()}`,
      medicine: input.medicine.trim(),
      batch: input.batch.trim(),
      expiry: input.expiry,
      stock: input.stock,
      reorderPoint: input.reorderPoint,
      pricePerUnit: input.pricePerUnit,
      status,
    }
    const enteredByStaffId = input.enteredByStaffId || 'unknown'
    const enteredByName = input.enteredByName || 'Pharmacy'
    const entry: HmsStockEntry = {
      id: `STKE-${Date.now()}`,
      stockId: row.id,
      medicine: row.medicine,
      batch: row.batch,
      expiry: row.expiry,
      quantityAdded: row.stock,
      pricePerUnit: row.pricePerUnit,
      entryDate: input.entryDate || nowDateStr(),
      entryTime: nowTimeStr(),
      enteredByStaffId,
      enteredByName,
      type: 'new',
    }
    return {
      ...prev,
      pharmacyStock: [row, ...prev.pharmacyStock],
      stockEntries: [entry, ...prev.stockEntries],
      auditLogs: [
        {
          ts: nowAuditTs(),
          actor: `${enteredByName} (${enteredByStaffId})`,
          action: 'add_stock_item',
          record: `${row.medicine} (${row.stock}) · Batch ${row.batch}`,
        },
        ...prev.auditLogs,
      ],
    }
  })
}

export function addFeedbackInStore(input: {
  appointmentId: string
  patientName: string
  patientPhone: string
  doctor: string
  rating: number
  facilityRating: number
  comment: string
}): void {
  mutateHmsState((prev) => ({
    ...prev,
    feedbacks: [
      {
        id: `FB-${Date.now()}`,
        appointmentId: input.appointmentId,
        patientName: input.patientName,
        patientPhone: input.patientPhone,
        doctor: input.doctor,
        rating: input.rating,
        facilityRating: input.facilityRating,
        comment: input.comment.trim(),
        date: nowDateStr(),
      },
      ...prev.feedbacks,
    ],
    auditLogs: [
      { ts: nowAuditTs(), actor: 'patient', action: 'submit_feedback', record: `${input.doctor} (${input.rating}★)` },
      ...prev.auditLogs,
    ],
  }))
}

export function addBroadcastInStore(message: string, sender = 'Hospital Admin'): void {
  mutateHmsState((prev) => ({
    ...prev,
    broadcasts: [
      {
        id: `BC-${Date.now()}`,
        sender,
        message: message.trim(),
        sentAt: `${nowDateStr()} ${nowTimeStr()}`,
      },
      ...prev.broadcasts,
    ],
    auditLogs: [
      { ts: nowAuditTs(), actor: 'admin', action: 'send_broadcast', record: message.trim().slice(0, 60) },
      ...prev.auditLogs,
    ],
  }))
}

export function addAdmissionInStore(input: {
  name: string
  age: number
  gender: string
  dept: string
  doctor: string
  bed: string
  status: HmsAdmission['status']
  actor?: string
}): void {
  mutateHmsState((prev) => {
    const row: HmsAdmission = {
      id: `IPD-${String(prev.admissions.length + 1).padStart(3, '0')}`,
      name: input.name.trim(),
      age: input.age || 30,
      gender: input.gender,
      dept: input.dept,
      doctor: input.doctor,
      bed: input.bed.trim(),
      admittedOn: nowDateStr(),
      status: input.status,
    }
    return {
      ...prev,
      admissions: [row, ...prev.admissions],
      auditLogs: [
        { ts: nowAuditTs(), actor: input.actor || 'admin', action: 'admit_ipd_patient', record: `${row.id} · ${row.name} (${row.bed})` },
        ...prev.auditLogs,
      ],
    }
  })
}

export function updateAdmissionStatusInStore(id: string, status: HmsAdmission['status'], actor = 'admin'): void {
  mutateHmsState((prev) => ({
    ...prev,
    admissions: prev.admissions.map((a) => (a.id === id ? { ...a, status } : a)),
    auditLogs: [
      { ts: nowAuditTs(), actor, action: `ipd_${status}`, record: id },
      ...prev.auditLogs,
    ],
  }))
}

export function addDepartmentInStore(name: string): void {
  const clean = name.trim()
  if (!clean) return
  mutateHmsState((prev) => {
    if (prev.departments.some((d) => d.toLowerCase() === clean.toLowerCase())) return prev
    return {
      ...prev,
      departments: [...prev.departments, clean],
      auditLogs: [
        { ts: nowAuditTs(), actor: 'admin', action: 'add_department', record: clean },
        ...prev.auditLogs,
      ],
    }
  })
}

export function saveClinicSettingsInStore(settings: HmsClinicSettings): void {
  mutateHmsState((prev) => ({
    ...prev,
    clinicSettings: settings,
    auditLogs: [
      { ts: nowAuditTs(), actor: 'admin', action: 'update_clinic_settings', record: settings.hospitalName },
      ...prev.auditLogs,
    ],
  }))
}
