/**
 * Hospital GPS geofenced staff attendance utilities.
 * Stored in localStorage under dedicated keys so staff and admin portals stay in sync.
 */

export const GEOFENCE_RADIUS_METERS = 50

export const DEFAULT_HOSPITAL_LOCATION: HospitalLocation = {
  lat: 19.606163,
  lng: 81.667641,
  radiusMeters: GEOFENCE_RADIUS_METERS,
  label: 'Jeevan Hospital (JM49+F36, Kondagaon, Chhattisgarh 494226)',
  updatedAt: '2026-12-31T16:08:00+05:30',
  updatedBy: 'Verified Plus Code 7MF3JM49+F36',
}

const LOCATION_KEY = 'jeevan_hospital_geofence_v1'
const ATTENDANCE_KEY = 'jeevan_hospital_attendance_v1'

export interface HospitalLocation {
  lat: number
  lng: number
  radiusMeters: number
  label: string
  updatedAt: string
  updatedBy?: string
}

export interface AttendanceRecord {
  id: string
  staffId: string
  staffName: string
  role: string
  date: string // YYYY-MM-DD
  checkInTime: string // ISO string
  checkOutTime?: string // ISO string
  distanceMeters: number
  accuracyMeters: number
  lat: number
  lng: number
  status: 'checked_in' | 'checked_out'
}

export function haversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371000 // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(R * c)
}

export function getHospitalLocation(): HospitalLocation {
  if (typeof window === 'undefined') return DEFAULT_HOSPITAL_LOCATION
  try {
    const raw = window.localStorage.getItem(LOCATION_KEY)
    if (!raw) return DEFAULT_HOSPITAL_LOCATION
    const parsed = JSON.parse(raw) as HospitalLocation
    if (typeof parsed.lat !== 'number' || typeof parsed.lng !== 'number') return DEFAULT_HOSPITAL_LOCATION
    return {
      ...parsed,
      radiusMeters: parsed.radiusMeters || GEOFENCE_RADIUS_METERS,
    }
  } catch {
    return DEFAULT_HOSPITAL_LOCATION
  }
}

export function saveHospitalLocation(loc: HospitalLocation): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(LOCATION_KEY, JSON.stringify(loc))
}

export function getAttendanceRecords(): AttendanceRecord[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(ATTENDANCE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as AttendanceRecord[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveAttendanceRecords(records: AttendanceRecord[]): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records))
}

export function todayIsoDate(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function markCheckIn(params: {
  staffId: string
  staffName: string
  role: string
  lat: number
  lng: number
  distanceMeters: number
  accuracyMeters: number
}): AttendanceRecord {
  const records = getAttendanceRecords()
  const date = todayIsoDate()
  const record: AttendanceRecord = {
    id: `ATT-${Date.now()}`,
    staffId: params.staffId,
    staffName: params.staffName,
    role: params.role,
    date,
    checkInTime: new Date().toISOString(),
    distanceMeters: params.distanceMeters,
    accuracyMeters: Math.round(params.accuracyMeters),
    lat: params.lat,
    lng: params.lng,
    status: 'checked_in',
  }
  saveAttendanceRecords([record, ...records])
  return record
}

export function markCheckOut(recordId: string): AttendanceRecord | null {
  const records = getAttendanceRecords()
  const idx = records.findIndex((r) => r.id === recordId)
  if (idx === -1) return null
  const updated: AttendanceRecord = {
    ...records[idx],
    checkOutTime: new Date().toISOString(),
    status: 'checked_out',
  }
  records[idx] = updated
  saveAttendanceRecords([...records])
  return updated
}

const LAST_GPS_KEY = 'jeevan_hospital_last_gps_v1'

export interface CapturedLocation {
  lat: number
  lng: number
  accuracy: number
  capturedAt: string
}

export function saveCapturedLocation(loc: CapturedLocation): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(LAST_GPS_KEY, JSON.stringify(loc))
}

export function getCapturedLocation(): CapturedLocation | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(LAST_GPS_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CapturedLocation
    if (typeof parsed.lat !== 'number' || typeof parsed.lng !== 'number') return null
    return parsed
  } catch {
    return null
  }
}
