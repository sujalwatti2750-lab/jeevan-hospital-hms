import { NextResponse } from 'next/server'
import {
  PATIENT_SESSION_COOKIE,
  PATIENT_SESSION_TTL_SECONDS,
  createPatientSessionToken,
  validateOtp,
  verifyOtpSchema,
} from '@/lib/otp-store'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request body.' }, { status: 400 })
  }

  const parsed = verifyOtpSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid OTP input.' },
      { status: 400 },
    )
  }

  const { phone, otp } = parsed.data
  const result = validateOtp(phone, otp)
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status })
  }

  const sessionToken = createPatientSessionToken(phone)
  const response = NextResponse.json({
    ok: true,
    verified: true,
    phone,
  })

  response.cookies.set(PATIENT_SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: PATIENT_SESSION_TTL_SECONDS,
  })

  return response
}
