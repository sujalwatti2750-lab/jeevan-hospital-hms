/**
 * Server-only OTP generation, hashing, rate-limiting, SMS dispatch,
 * and signed session cookie utilities for Jeevan Hospital HMS.
 */

import crypto from 'node:crypto'
import { z } from 'zod'

export const OTP_TTL_MS = 5 * 60 * 1000 // 5 minutes
export const OTP_COOLDOWN_MS = 30 * 1000 // 30 seconds between resends
export const OTP_RATE_WINDOW_MS = 15 * 60 * 1000 // 15 minutes
export const OTP_MAX_SENDS_PER_WINDOW = 5
export const OTP_MAX_VERIFY_ATTEMPTS = 5
export const PATIENT_SESSION_COOKIE = 'jh_patient_session'
export const PATIENT_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 days

export const sendOtpSchema = z.object({
  phone: z
    .string()
    .transform((v) => v.replace(/\D/g, ''))
    .refine((v) => /^[6-9]\d{9}$/.test(v), 'Enter a valid 10-digit Indian mobile number.'),
})

export const verifyOtpSchema = z.object({
  phone: z
    .string()
    .transform((v) => v.replace(/\D/g, ''))
    .refine((v) => /^[6-9]\d{9}$/.test(v), 'Enter a valid 10-digit Indian mobile number.'),
  otp: z
    .string()
    .transform((v) => v.replace(/\D/g, ''))
    .refine((v) => /^\d{6}$/.test(v), 'Enter the 6-digit OTP.'),
})

interface OtpRecord {
  hash: string
  expiresAt: number
  attempts: number
  lastSentAt: number
}

interface RateBucket {
  timestamps: number[]
}

const g = globalThis as typeof globalThis & {
  __jhOtpStore?: Map<string, OtpRecord>
  __jhOtpRateStore?: Map<string, RateBucket>
  __jhOtpSecret?: string
}

function getOtpStore(): Map<string, OtpRecord> {
  if (!g.__jhOtpStore) g.__jhOtpStore = new Map()
  return g.__jhOtpStore
}

function getRateStore(): Map<string, RateBucket> {
  if (!g.__jhOtpRateStore) g.__jhOtpRateStore = new Map()
  return g.__jhOtpRateStore
}

function getSigningSecret(): string {
  if (process.env.OTP_SECRET && process.env.OTP_SECRET.length >= 16) {
    return process.env.OTP_SECRET
  }
  if (!g.__jhOtpSecret) {
    // Ephemeral fallback for local dev only; always set OTP_SECRET in production.
    g.__jhOtpSecret = crypto.randomBytes(32).toString('hex')
  }
  return g.__jhOtpSecret
}

function hashOtp(phone: string, otp: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(`${phone}:${otp}`)
    .digest('hex')
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex')
  const bufB = Buffer.from(b, 'hex')
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

function pruneExpired(now: number): void {
  const store = getOtpStore()
  for (const [key, rec] of store.entries()) {
    if (rec.expiresAt <= now) store.delete(key)
  }
  const rates = getRateStore()
  for (const [key, bucket] of rates.entries()) {
    const fresh = bucket.timestamps.filter((t) => now - t < OTP_RATE_WINDOW_MS)
    if (fresh.length === 0) rates.delete(key)
    else bucket.timestamps = fresh
  }
}

export function issueOtp(phone: string):
  | { ok: true; otp: string; expiresInSeconds: number }
  | { ok: false; error: string; retryAfterSeconds: number } {
  const now = Date.now()
  pruneExpired(now)

  const store = getOtpStore()
  const existing = store.get(phone)
  if (existing && now - existing.lastSentAt < OTP_COOLDOWN_MS) {
    const retryAfterSeconds = Math.ceil((OTP_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000)
    return {
      ok: false,
      error: `Please wait ${retryAfterSeconds}s before requesting another OTP.`,
      retryAfterSeconds,
    }
  }

  const rates = getRateStore()
  const bucket = rates.get(phone) ?? { timestamps: [] }
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < OTP_RATE_WINDOW_MS)
  if (bucket.timestamps.length >= OTP_MAX_SENDS_PER_WINDOW) {
    const oldest = bucket.timestamps[0] ?? now
    const retryAfterSeconds = Math.ceil((OTP_RATE_WINDOW_MS - (now - oldest)) / 1000)
    return {
      ok: false,
      error: 'Too many OTP requests. Please try again later.',
      retryAfterSeconds,
    }
  }

  const otp = String(crypto.randomInt(100000, 1000000))
  store.set(phone, {
    hash: hashOtp(phone, otp),
    expiresAt: now + OTP_TTL_MS,
    attempts: 0,
    lastSentAt: now,
  })
  bucket.timestamps.push(now)
  rates.set(phone, bucket)

  return { ok: true, otp, expiresInSeconds: Math.floor(OTP_TTL_MS / 1000) }
}

export function validateOtp(
  phone: string,
  otp: string,
): { ok: true } | { ok: false; error: string; status: number } {
  const now = Date.now()
  pruneExpired(now)

  const store = getOtpStore()
  const record = store.get(phone)
  if (!record || record.expiresAt <= now) {
    return { ok: false, error: 'OTP expired or not found. Please request a new OTP.', status: 400 }
  }

  if (record.attempts >= OTP_MAX_VERIFY_ATTEMPTS) {
    store.delete(phone)
    return {
      ok: false,
      error: 'Too many incorrect attempts. Please request a new OTP.',
      status: 429,
    }
  }

  const candidateHash = hashOtp(phone, otp)
  if (!safeEqualHex(record.hash, candidateHash)) {
    record.attempts += 1
    store.set(phone, record)
    const remaining = OTP_MAX_VERIFY_ATTEMPTS - record.attempts
    if (remaining <= 0) {
      store.delete(phone)
      return {
        ok: false,
        error: 'Too many incorrect attempts. Please request a new OTP.',
        status: 429,
      }
    }
    return {
      ok: false,
      error: `Invalid OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
      status: 401,
    }
  }

  // Single-use OTP: delete immediately after verification.
  store.delete(phone)
  return { ok: true }
}

export function createPatientSessionToken(phone: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      phone,
      role: 'patient',
      exp: Math.floor(Date.now() / 1000) + PATIENT_SESSION_TTL_SECONDS,
    }),
  ).toString('base64url')
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url')
  return `${payload}.${sig}`
}

export function verifyPatientSessionToken(token: string): { phone: string; role: 'patient' } | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [payload, sig] = parts
  const expected = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url')
  const bufA = Buffer.from(sig)
  const bufB = Buffer.from(expected)
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) return null

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      phone?: string
      role?: string
      exp?: number
    }
    if (!parsed.phone || parsed.role !== 'patient' || !parsed.exp) return null
    if (parsed.exp <= Math.floor(Date.now() / 1000)) return null
    return { phone: parsed.phone, role: 'patient' }
  } catch {
    return null
  }
}

export type SmsProvider = 'msg91' | 'fast2sms' | 'twilio' | 'dev'

export interface SmsDispatchResult {
  sent: boolean
  provider: SmsProvider
  error?: string
}

/**
 * Dispatches OTP via whichever SMS provider env vars are configured.
 * Priority: MSG91 -> Fast2SMS -> Twilio -> Dev fallback (non-production only).
 */
export async function sendOtpSms(phone: string, otp: string): Promise<SmsDispatchResult> {
  // 1. MSG91 (recommended for India DLT-registered hospital SMS)
  if (process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID) {
    try {
      const res = await fetch('https://control.msg91.com/api/v5/otp', {
        method: 'POST',
        headers: {
          authkey: process.env.MSG91_AUTH_KEY,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          template_id: process.env.MSG91_TEMPLATE_ID,
          mobile: `91${phone}`,
          otp,
        }),
      })
      if (!res.ok) {
        return { sent: false, provider: 'msg91', error: `MSG91 returned HTTP ${res.status}` }
      }
      return { sent: true, provider: 'msg91' }
    } catch {
      return { sent: false, provider: 'msg91', error: 'Failed to reach MSG91 SMS gateway.' }
    }
  }

  // 2. Fast2SMS (simple Indian OTP route)
  if (process.env.FAST2SMS_API_KEY) {
    try {
      const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          authorization: process.env.FAST2SMS_API_KEY,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          route: 'otp',
          variables_values: otp,
          numbers: phone,
        }),
      })
      if (!res.ok) {
        return { sent: false, provider: 'fast2sms', error: `Fast2SMS returned HTTP ${res.status}` }
      }
      return { sent: true, provider: 'fast2sms' }
    } catch {
      return { sent: false, provider: 'fast2sms', error: 'Failed to reach Fast2SMS gateway.' }
    }
  }

  // 3. Twilio
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_FROM_NUMBER
  ) {
    try {
      const auth = Buffer.from(
        `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`,
      ).toString('base64')
      const body = new URLSearchParams({
        To: `+91${phone}`,
        From: process.env.TWILIO_FROM_NUMBER,
        Body: `Your Jeevan Hospital verification OTP is ${otp}. Valid for 5 minutes. Do not share it.`,
      })
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
        },
      )
      if (!res.ok) {
        return { sent: false, provider: 'twilio', error: `Twilio returned HTTP ${res.status}` }
      }
      return { sent: true, provider: 'twilio' }
    } catch {
      return { sent: false, provider: 'twilio', error: 'Failed to reach Twilio SMS gateway.' }
    }
  }

  // 4. Dev-only fallback (never returns OTP in production)
  if (process.env.NODE_ENV !== 'production') {
    console.info(`[Jeevan Hospital OTP DEV] +91-${phone} => ${otp}`)
    return { sent: true, provider: 'dev' }
  }

  return {
    sent: false,
    provider: 'dev',
    error: 'No SMS provider configured. Set MSG91_AUTH_KEY, FAST2SMS_API_KEY, or TWILIO_* env vars.',
  }
}
