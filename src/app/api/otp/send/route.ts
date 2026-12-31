import { NextResponse } from 'next/server'
import { issueOtp, sendOtpSms, sendOtpSchema } from '@/lib/otp-store'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request body.' }, { status: 400 })
  }

  const parsed = sendOtpSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid mobile number.' },
      { status: 400 },
    )
  }

  const { phone } = parsed.data
  const issued = issueOtp(phone)
  if (!issued.ok) {
    return NextResponse.json(
      { ok: false, error: issued.error, retryAfterSeconds: issued.retryAfterSeconds },
      {
        status: 429,
        headers: { 'Retry-After': String(issued.retryAfterSeconds) },
      },
    )
  }

  const sms = await sendOtpSms(phone, issued.otp)
  if (!sms.sent) {
    return NextResponse.json(
      { ok: false, error: sms.error ?? 'Failed to send OTP SMS.' },
      { status: 502 },
    )
  }

  const isDev = process.env.NODE_ENV !== 'production' && sms.provider === 'dev'
  return NextResponse.json({
    ok: true,
    expiresInSeconds: issued.expiresInSeconds,
    provider: sms.provider,
    ...(isDev ? { demoOtp: issued.otp } : {}),
  })
}
