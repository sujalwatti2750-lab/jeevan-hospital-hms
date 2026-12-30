/**
 * Hospital master registry: doctors, nurses, patients and beds.
 *
 * In demo mode (no Supabase) the registry is persisted to localStorage so the
 * admin "Staff & Registry" tab and the login page share one source of truth.
 * Only entries flagged `verified` may sign in with their unique staff ID.
 */

export type RegistryRole = 'doctor' | 'nurse' | 'patient' | 'bed'

export interface RegistryEntry {
  id: string
  role: RegistryRole
  name: string
  photo: string // data URL or empty for initial-avatar
  verified: boolean
  meta?: string // e.g. department for a doctor, bed no. for a bed
  createdAt: string
}

const STORAGE_KEY = 'jeevan_hospital_registry'

const SEED: RegistryEntry[] = [
  { id: 'DOC-001', role: 'doctor', name: 'Dr. Suman Nag', photo: '', verified: true, meta: 'Cardiology', createdAt: '2026-01-01' },
  { id: 'DOC-002', role: 'doctor', name: 'Dr. O.P. Nag', photo: '', verified: true, meta: 'General Medicine', createdAt: '2026-01-01' },
  { id: 'NUR-001', role: 'nurse', name: 'Priya Verma', photo: '', verified: true, meta: 'IPD Ward', createdAt: '2026-01-01' },
  { id: 'NUR-002', role: 'nurse', name: 'Rohit Sahu', photo: '', verified: false, meta: 'OPD', createdAt: '2026-06-15' },
  { id: 'PAT-001', role: 'patient', name: 'Anil Sharma', photo: '', verified: true, meta: 'M-42', createdAt: '2026-12-29' },
  { id: 'BED-001', role: 'bed', name: 'GEN-04', photo: '', verified: true, meta: 'General Ward', createdAt: '2026-01-01' },
]

const PREFIX: Record<RegistryRole, string> = {
  doctor: 'DOC',
  nurse: 'NUR',
  patient: 'PAT',
  bed: 'BED',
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

/** Generate a collision-safe ID like DOC-004 based on the role's prefix. */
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

/** Find a verified entry by exact staff ID (case-insensitive). */
export function findVerifiedByRole(id: string, role: 'doctor' | 'nurse'): RegistryEntry | undefined {
  const clean = id.trim().toUpperCase()
  return getRegistry().find((e) => e.role === role && e.verified && e.id.toUpperCase() === clean)
}

/** Initials avatar fallback for people without a photo. */
export function initialsOf(name: string): string {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}
