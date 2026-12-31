/**
 * Hospital master registry: doctors, nurses, reception, pharmacy, and admin.
 * Persisted in localStorage so the Admin Registry tab and Login page share one source of truth.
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
  phone?: string
  password?: string
  createdAt: string
  isPresent?: boolean
  callToken?: string
  createdBy?: string
  updatedAt: string
  email?: string
  canManageStock?: boolean
}

const STORAGE_KEY = 'jeevan_hospital_registry_v2'

const SEED: RegistryEntry[] = [
  { id: 'DOC-001', role: 'doctor', name: 'Dr. Suman Nag', photo: '', verified: true, meta: 'Gynaecology', createdAt: '2026-01-01', password: '1111', isPresent: true, createdBy: 'system', updatedAt: '2026-01-01' },
  { id: 'DOC-002', role: 'doctor', name: 'Dr. O.P. Nag', photo: '', verified: true, meta: 'General Medicine', createdAt: '2026-01-01', password: '1111', isPresent: true, createdBy: 'system', updatedAt: '2026-01-01' },
  { id: 'NUR-001', role: 'nurse', name: 'Nursing Station', photo: '', verified: true, meta: 'IPD / OPD Ward', createdAt: '2026-01-01', password: '2222', isPresent: true, createdBy: 'system', updatedAt: '2026-01-01' },
  { id: 'REC-001', role: 'receptionist', name: 'Front Desk Reception', photo: '', verified: true, meta: 'Front Desk', createdAt: '2026-01-01', password: '3333', isPresent: true, createdBy: 'system', updatedAt: '2026-01-01' },
  { id: 'PHAR-001', role: 'pharmacist', name: 'Hospital Pharmacy', photo: '', verified: true, meta: 'Pharmacy', createdAt: '2026-01-01', password: '4444', isPresent: true, createdBy: 'system', updatedAt: '2026-01-01' },
  // Admin credentials: ID = 'OPNAG', Password = 7974503182
  { id: 'ADM-001', role: 'admin', name: 'Hospital Administrator', photo: '', verified: true, createdAt: '2026-01-01', password: '7974503182', isPresent: true, createdBy: 'system', updatedAt: '2026-01-01' },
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
      const n = Number(e.id.replace(`${prefix}-`, '')) || 0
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
