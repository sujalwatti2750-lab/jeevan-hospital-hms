/**
 * Hospital master registry: doctors, nurses, patients, beds, and admin.
 *
 * In demo mode (no Supabase) the registry is persisted to localStorage so the
 * admin "Staff & Registry" tab and the login page share one source of truth.
 * Only entries flagged `verified` may sign in with their unique staff ID.
 */

export type RegistryRole = 'doctor' | 'nurse' | 'receptionist' | 'pharmacist' | 'wardboy' | 'worker' | 'patient' | 'bed' | 'admin'

export interface RegistryEntry {
  id: string
  role: RegistryRole
  name: string
  photo: string // data URL or empty for initial-avatar
  verified: boolean
  meta?: string // e.g. department for a doctor, bed no. for a bed
  phone?: string // contact number, optional but captured for staff/patients
  password?: string // staff only: hashed or plain text password
  createdAt: string
  isPresent?: boolean // presence status for staff/patients
  callToken?: string // token for calling staff/patients
  createdBy?: string // who created/modified this entry
  updatedAt: string
  email?: string // optional email for users
}

const STORAGE_KEY = 'jeevan_hospital_registry'

const SEED: RegistryEntry[] = [
  { id: 'DOC-001', role: 'doctor', name: 'Dr. Suman Nag', photo: '', verified: true, meta: 'Gynaecology', createdAt: '2026-01-01', password: '1111', phone: '9876543210', email: 'suman.nag@jhospital.com', isPresent: true, callToken: 'CALL-001', createdBy: 'system', updatedAt: '2026-01-01' },
  { id: 'DOC-002', role: 'doctor', name: 'Dr. O.P. Nag', photo: '', verified: true, meta: 'General Medicine', createdAt: '2026-01-01', password: '1111', phone: '9876543211', email: 'op.nag@jhospital.com', isPresent: true, callToken: 'CALL-002', createdBy: 'system', updatedAt: '2026-01-01' },
  { id: 'NUR-001', role: 'nurse', name: 'Priya Verma', photo: '', verified: true, meta: 'IPD Ward', createdAt: '2026-01-01', password: '2222', phone: '9876543212', isPresent: true, callToken: 'CALL-003', createdBy: 'system', updatedAt: '2026-01-01' },
  { id: 'NUR-002', role: 'nurse', name: 'Rohit Sahu', photo: '', verified: false, meta: 'OPD', createdAt: '2026-06-15', password: '2222', phone: '9876543213', isPresent: true, callToken: 'CALL-004', createdBy: 'system', updatedAt: '2026-06-15' },
  { id: 'REC-001', role: 'receptionist', name: 'Anjali Rao', photo: '', verified: true, meta: 'Front Desk', createdAt: '2026-01-01', password: '3333', phone: '9876543214', isPresent: true, callToken: 'CALL-005', createdBy: 'system', updatedAt: '2026-01-01' },
  { id: 'PHAR-001', role: 'pharmacist', name: 'Vijay Patel', photo: '', verified: true, meta: 'Pharmacy', createdAt: '2026-01-01', password: '4444', phone: '9876543215', isPresent: true, callToken: 'CALL-006', createdBy: 'system', updatedAt: '2026-01-01' },
  { id: 'WRD-001', role: 'wardboy', name: 'Mohan Das', photo: '', verified: true, meta: 'General Ward', createdAt: '2026-01-01', password: '5555', phone: '9876543216', isPresent: true, callToken: 'CALL-009', createdBy: 'system', updatedAt: '2026-01-01' },
  { id: 'WRK-001', role: 'worker', name: 'Sita Rai', photo: '', verified: true, meta: 'Housekeeping', createdAt: '2026-01-01', password: '6666', phone: '9876543217', isPresent: true, callToken: 'CALL-010', createdBy: 'system', updatedAt: '2026-01-01' },
  { id: 'PAT-001', role: 'patient', name: 'Anil Sharma', photo: '', verified: true, meta: 'M-42', createdAt: '2026-12-29', phone: '9876543218', email: 'anil@example.com', isPresent: true, callToken: 'CALL-007', createdBy: 'system', updatedAt: '2026-12-29' },
  { id: 'BED-001', role: 'bed', name: 'GEN-04', photo: '', verified: true, meta: 'General Ward', createdAt: '2026-01-01', isPresent: true, callToken: 'CALL-008', createdBy: 'system', updatedAt: '2026-01-01' },
  // Admin credentials: ID = 'admin' or 'OPNAG', Password = 7974503182
  { id: 'ADM-001', role: 'admin', name: 'Hospital Administrator', photo: '', verified: true, createdAt: '2026-01-01', password: '7974503182', isPresent: true, callToken: 'CALL-011', createdBy: 'system', updatedAt: '2026-01-01', email: 'admin@jhospital.com' },
]

const PREFIX: Record<RegistryRole, string> = {
  doctor: 'DOC',
  nurse: 'NUR',
  receptionist: 'REC',
  pharmacist: 'PHAR',
  wardboy: 'WRD',
  worker: 'WRK',
  patient: 'PAT',
  bed: 'BED',
  admin: 'ADM',
}

export function getRegistry(): RegistryEntry[] {
  if (typeof window === 'undefined') return SEED
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return SEED
    const parsed = JSON.parse(raw) as RegistryEntry[]
    return Array.isArray(parsed) && parsed.length ? parsed : SEED
  } catch {
    return SEED
  }
}

export function saveRegistry(entries: RegistryEntry[]): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

export function makeUniqueId(role: RegistryRole, existing: RegistryEntry[]): string {
  const prefix = PREFIX[role]
  const highest = existing
    .filter((e) => e.id.startsWith(prefix))
    .reduce((max, e) => {
      const n = Number(e.id.slice(prefix.length)) || 0
      return Math.max(max, n)
    }, 0)
  return `${prefix}-${String(highest + 1).padStart(3, '0')}`
}

export function findVerifiedByRole(id: string, role: RegistryRole): RegistryEntry | undefined {
  const clean = id.trim().toUpperCase()
  return getRegistry().find((e) => e.role === role && e.verified && e.id.toUpperCase() === clean)
}

export function findVerifiedById(id: string): RegistryEntry | undefined {
  const clean = id.trim().toUpperCase()
  return getRegistry().find((e) => e.verified && e.id.toUpperCase() === clean)
}

export function findVerifiedByNumber(num: string): RegistryEntry | undefined {
  const clean = num.trim()
  return getRegistry().find((e) => e.verified && e.id.toUpperCase().endsWith(`-${clean}`))
}

export function findVerifiedAdmin(idOrName: string): RegistryEntry | undefined {
  const clean = idOrName.trim().toLowerCase()
  return getRegistry().find((e) => e.role === 'admin' && e.verified && (e.id.toLowerCase() === clean || e.name.toLowerCase() === clean))
}

export function initialsOf(name: string): string {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}