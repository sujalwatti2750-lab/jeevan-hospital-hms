/**
 * Persistent per-browser device identifier used to enforce
 * single-device sign-in for non-admin staff IDs.
 */

const DEVICE_ID_KEY = 'jh_device_id_v1'

export function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return 'server'
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_KEY)
    if (existing && existing.length >= 12) return existing
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
    window.localStorage.setItem(DEVICE_ID_KEY, id)
    return id
  } catch {
    return `dev-ephemeral-${Date.now()}`
  }
}
