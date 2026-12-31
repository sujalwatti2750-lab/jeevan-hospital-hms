/**
 * Single-device active session lock API for non-admin, non-doctor staff IDs.
 * - Nurses, Receptionists, and Pharmacists: 1 active device per ID.
 * - Admin (OPNAG / ADM-001) and Doctors (DOC-*): excluded (multiple devices allowed).
 *
 * NOTE: Uses an in-memory Map for demo/single-instance runtime. On multi-instance
 * serverless production (Vercel), back this map with Supabase or Upstash Redis.
 */

import { NextResponse } from 'next/server'
import { z } from 'zod'

const SESSION_TTL_MS = 12 * 60 * 60 * 1000 // 12 hours auto-expiry so closed tabs don't lock forever

const acquireSchema = z.object({
  staffId: z.string().trim().min(2).max(40),
  role: z.enum(['doctor', 'nurse', 'receptionist', 'pharmacist', 'admin']),
  name: z.string().trim().max(100).optional(),
  deviceId: z.string().trim().min(8).max(120),
})

const releaseSchema = z.object({
  staffId: z.string().trim().min(2).max(40),
  deviceId: z.string().trim().min(8).max(120).optional(),
  force: z.boolean().optional(),
})

interface DeviceLock {
  staffId: string
  role: string
  name?: string
  deviceId: string
  loggedInAt: string
  expiresAt: number
}

const g = globalThis as typeof globalThis & {
  __jhDeviceLocks?: Map<string, DeviceLock>
}

function getLockStore(): Map<string, DeviceLock> {
  if (!g.__jhDeviceLocks) g.__jhDeviceLocks = new Map()
  return g.__jhDeviceLocks
}

function isMultiDeviceAllowed(staffId: string, role?: string): boolean {
  const clean = staffId.trim().toUpperCase()
  return (
    role === 'admin' ||
    role === 'doctor' ||
    clean === 'ADM-001' ||
    clean === 'OPNAG' ||
    clean.startsWith('DOC-')
  )
}

function pruneExpired(now: number): void {
  const store = getLockStore()
  for (const [key, lock] of store.entries()) {
    if (lock.expiresAt <= now) store.delete(key)
  }
}

export async function GET(request: Request) {
  const now = Date.now()
  pruneExpired(now)
  const { searchParams } = new URL(request.url)
  const staffId = searchParams.get('staffId')?.trim().toUpperCase()

  const store = getLockStore()
  if (staffId) {
    const lock = store.get(staffId)
    return NextResponse.json({
      ok: true,
      locked: Boolean(lock),
      lock: lock
        ? {
            staffId: lock.staffId,
            role: lock.role,
            name: lock.name,
            loggedInAt: lock.loggedInAt,
            expiresAt: lock.expiresAt,
          }
        : null,
    })
  }

  const sessions = Array.from(store.values()).map((lock) => ({
    staffId: lock.staffId,
    role: lock.role,
    name: lock.name,
    loggedInAt: lock.loggedInAt,
    expiresAt: lock.expiresAt,
  }))
  return NextResponse.json({ ok: true, sessions })
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request body.' }, { status: 400 })
  }

  const parsed = acquireSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid device session request.' },
      { status: 400 },
    )
  }

  const { staffId, role, name, deviceId } = parsed.data
  const key = staffId.toUpperCase()

  // Admin and Doctors are explicitly excluded from single-device restriction.
  if (isMultiDeviceAllowed(key, role)) {
    return NextResponse.json({ ok: true, bypassed: true, staffId: key })
  }

  const now = Date.now()
  pruneExpired(now)
  const store = getLockStore()
  const existing = store.get(key)

  if (existing && existing.deviceId !== deviceId) {
    return NextResponse.json(
      {
        ok: false,
        code: 'DEVICE_LOCKED',
        error: `${key} is already signed in on another device. Please sign out from that device first or ask Admin to reset the session.`,
      },
      { status: 409 },
    )
  }

  const lock: DeviceLock = {
    staffId: key,
    role,
    name,
    deviceId,
    loggedInAt: existing?.loggedInAt ?? new Date(now).toISOString(),
    expiresAt: now + SESSION_TTL_MS,
  }
  store.set(key, lock)

  return NextResponse.json({
    ok: true,
    staffId: key,
    expiresAt: lock.expiresAt,
  })
}

export async function DELETE(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request body.' }, { status: 400 })
  }

  const parsed = releaseSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid release request.' },
      { status: 400 },
    )
  }

  const key = parsed.data.staffId.toUpperCase()
  const store = getLockStore()
  const existing = store.get(key)
  if (!existing) {
    return NextResponse.json({ ok: true, released: false })
  }

  if (!parsed.data.force && existing.deviceId !== parsed.data.deviceId) {
    return NextResponse.json(
      { ok: false, error: 'Only the active device or Admin can release this session.' },
      { status: 403 },
    )
  }

  store.delete(key)
  return NextResponse.json({ ok: true, released: true })
}
