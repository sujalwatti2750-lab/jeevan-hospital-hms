'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  CheckCircleIcon,
  PhoneCallIcon,
  ShieldCheckIcon,
  UserCheckIcon,
} from '@/components/icons/MedicalIcons'
import {
  sendOtp as sendFirebaseOtp,
  verifyOtp,
  isFirebaseConfigured,
  type ConfirmationResult,
} from '@/lib/firebase'
import { findVerifiedByRole, type RegistryEntry } from '@/lib/registry'

const ROLE_PORTALS: Record<string, string> = {
  patient: '/patient',
  reception: '/reception',
  doctor: '/doctor',
  lab: '/lab',
  pharmacy: '/pharmacy',
  admin: '/admin',
}

const ROLE_LABELS: Record<string, string> = {
  patient: 'Patient',
  reception: 'Reception',
  doctor: 'Doctor',
  lab: 'Lab Technician',
  pharmacy: 'Pharmacist',
  admin: 'Admin',
}

type Method = 'mobile' | 'email' | 'google' | 'apple' | 'staffid'
type Tab = 'signin' | 'signup'

interface SignupForm {
  fullName: string
  mobile: string
  dob: string
  gender: string
  address: string
}

function GoogleGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.91 3.28-4.74 3.28-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.2 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.82 6.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  )
}

function AppleGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.36 12.79c-.02-2.05 1.68-3.02 1.76-3.07-.96-1.4-1.95-1.58-2.37-1.6-1-.11-2 .6-2.5.6-.51 0-1.3-.59-2.14-.57-1.1.02-2.12.64-2.69 1.63-1.15 1.99-.3 4.93.2 5.94.48.98 1.07 2.02 1.84 2.02.75 0 1.03-.48 1.93-.48.9 0 1.15.48 1.94.48.81 0 1.32-.84 1.8-1.82.56-1.11.79-2.19.8-2.25zM14.9 6.73c.41-.5.68-1.2.61-1.9-.58.03-1.27.39-1.69.89-.37.44-.7 1.15-.61 1.83.65.05 1.3-.32 1.69-.82z" />
    </svg>
  )
}

export default function LoginPage() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('signin')
  const [role, setRole] = useState<string>('patient')
  const [method, setMethod] = useState<Method>('mobile')

  // Sign-in state
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [socialNotice, setSocialNotice] = useState<string | null>(null)
  const [otpBusy, setOtpBusy] = useState(false)
  const [otpConfirmation, setOtpConfirmation] = useState<ConfirmationResult | null>(null)

  // Verified Staff ID sign-in (doctors / nurses only)
  const [staffRole, setStaffRole] = useState<'doctor' | 'nurse'>('doctor')
  const [staffId, setStaffId] = useState('')
  const [staffMatch, setStaffMatch] = useState<RegistryEntry | null>(null)
  const [staffChecking, setStaffChecking] = useState(false)

  // Sign-up state
  const [signup, setSignup] = useState<SignupForm>({
    fullName: '',
    mobile: '',
    dob: '',
    gender: 'Male',
    address: '',
  })
  const [createdUser, setCreatedUser] = useState<string | null>(null)

  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )

  // Unique username = name (no spaces) + last 5 digits of mobile
  const generatedUsername = useMemo(() => {
    const cleanName = signup.fullName
      .trim()
      .replace(/\s+/g, '')
      .toLowerCase()
    const last5 = signup.mobile.replace(/\D/g, '').slice(-5)
    if (!cleanName || last5.length < 5) return null
    return `${cleanName}-${last5}`
  }, [signup.fullName, signup.mobile])

  const sendOtp = async () => {
    setError(null)
    if (phone.replace(/\D/g, '').length !== 10) {
      setError('Enter a valid 10-digit mobile number.')
      return
    }
    setOtpSent(true)
    setOtpConfirmation(null)

    if (isFirebaseConfigured) {
      setOtpBusy(true)
      try {
        const confirmation = await sendFirebaseOtp(phone)
        setOtpConfirmation(confirmation)
      } catch (err) {
        setOtpSent(false)
        setError(
          err instanceof Error && /invalid-phone-number/i.test(err.message)
            ? 'That phone number looks invalid. Check it and try again.'
            : 'Could not send the SMS OTP. Try again, or use a different method.',
        )
      } finally {
        setOtpBusy(false)
      }
      return
    }
  }

  const handleSignin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!isSupabaseConfigured) {
      router.push(ROLE_PORTALS[role])
      return
    }
    if (method === 'mobile') {
      if (!otpSent) {
        setError('Send the OTP to your mobile first.')
        return
      }
      if (otp.length < 4) {
        setError('Enter the 6-digit OTP sent to your mobile.')
        return
      }
      if (isFirebaseConfigured && otpConfirmation) {
        setOtpBusy(true)
        try {
          await verifyOtp(otpConfirmation, otp)
        } catch (err) {
          setOtpBusy(false)
          setError(
            err instanceof Error && /code-incorrect/i.test(err.message)
              ? 'That code is wrong or expired. Request a new OTP.'
              : 'Verification failed. Please try again.',
          )
          return
        }
      }
    } else if (method === 'email') {
      if (!email || !password) {
        setError('Enter your email and password.')
        return
      }
    }
    router.push(ROLE_PORTALS[role])
    router.refresh()
  }

  const handleSocial = (provider: 'google' | 'apple') => {
    setError(null)
    if (!isSupabaseConfigured) {
      setSocialNotice(`${provider === 'google' ? 'Google' : 'Apple'} sign-in is not wired up yet in demo mode — opening the ${ROLE_LABELS[role]} portal with sample data.`)
      setTimeout(() => router.push(ROLE_PORTALS[role]), 700)
      return
    }
    setSocialNotice(`Redirecting to ${provider === 'google' ? 'Google' : 'Apple'}…`)
  }

  const handleStaffSignin = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setStaffMatch(null)
    const prefix = staffRole === 'doctor' ? 'DOC' : 'NUR'
    const raw = staffId.trim().toUpperCase()
    if (!raw) {
      setError('Enter your Staff ID number (e.g. 001 for DOC-001).')
      return
    }
    // Accept either a bare number ("001") or the full ID ("DOC-001").
    const fullId = raw.includes('-') ? raw : `${prefix}-${raw}`
    setStaffChecking(true)
    // Small async delay so the "verifying" state is visible, mirroring a real auth call.
    setTimeout(() => {
      const found = findVerifiedByRole(fullId, staffRole)
      setStaffChecking(false)
      if (!found) {
        setError(`No verified ${prefix} entry found for ${fullId}. Ask an admin to add & verify it, or check the number.`)
        return
      }
      setStaffMatch(found)
      const portal = staffRole === 'doctor' ? '/doctor' : '/reception'
      setTimeout(() => router.push(portal), 500)
    }, 400)
  }

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!signup.fullName || !generatedUsername) {
      setError('Please fill in your full name and a 10-digit mobile number to generate your username.')
      return
    }
    setCreatedUser(generatedUsername)
  }

  const fieldCls =
    'w-full px-4 py-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none'

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <div className="text-center mb-5">
          <div className="w-14 h-14 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black text-2xl mx-auto mb-3">
            JH
          </div>
          <h1 className="text-xl font-bold text-slate-900">Jeevan Hospital</h1>
          <p className="text-sm text-slate-500">
            {tab === 'signin' ? 'Sign in to your portal' : 'Create a new patient account'}
          </p>
        </div>

        {/* Sign in / Sign up tabs */}
        <div className="grid grid-cols-2 gap-2 mb-5 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => { setTab('signin'); setError(null) }}
            className={`py-2 rounded-lg text-xs font-bold transition ${
              tab === 'signin' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setTab('signup'); setError(null); setCreatedUser(null) }}
            className={`py-2 rounded-lg text-xs font-bold transition ${
              tab === 'signup' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Role selector */}
        <div className="grid grid-cols-3 gap-2 mb-5">
          {Object.entries(ROLE_LABELS).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setRole(key)
                if (tab === 'signin' && !isSupabaseConfigured) {
                  router.push(ROLE_PORTALS[key])
                }
              }}
              className={`px-2 py-2 rounded-lg text-xs font-semibold border transition ${
                role === key
                  ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-300 hover:border-teal-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'signin' ? (
          <div className="space-y-4">
            {/* Method switcher */}
            <div className="grid grid-cols-5 gap-1.5">
              {(
                [
                  { id: 'mobile', label: 'Mobile' },
                  { id: 'email', label: 'Email' },
                  { id: 'google', label: 'Google' },
                  { id: 'apple', label: 'Apple' },
                  { id: 'staffid', label: 'Staff ID' },
                ] as { id: Method; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => { setMethod(m.id); setError(null); setSocialNotice(null) }}
                  className={`py-2 rounded-lg text-[11px] font-bold border transition flex items-center justify-center gap-1 ${
                    method === m.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
                  }`}
                >
                  {m.id === 'google' && <GoogleGlyph />}
                  {m.id === 'apple' && <AppleGlyph />}
                  {m.label}
                </button>
              ))}
            </div>

            {method === 'mobile' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                    <PhoneCallIcon size={14} className="text-teal-600" /> Mobile Number
                  </label>
                  <div className="flex gap-2">
                    <input
                      inputMode="numeric"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="10-digit mobile"
                      className={fieldCls}
                    />
                    <button
                      type="button"
                      onClick={sendOtp}
                      disabled={otpBusy}
                      className="shrink-0 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-bold px-4 rounded-lg transition"
                    >
                      {otpBusy ? 'Sending…' : otpSent ? 'Resend OTP' : 'Send OTP'}
                    </button>
                  </div>
                </div>
                {otpSent && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      OTP
                    </label>
                    <input
                      inputMode="numeric"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="6-digit code"
                      className={fieldCls}
                    />
                    {isFirebaseConfigured ? (
                      <p className="text-[11px] text-teal-700 bg-teal-50 border border-teal-200 rounded px-2 py-1 mt-1">
                        An SMS with a 6-digit code was sent to +91 {phone}.
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-400 mt-1">
                        Demo mode — enter any 4+ digit code to continue.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {method === 'email' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={fieldCls}
                  />
                </div>
              </div>
            )}

            {method === 'google' && (
              <button
                type="button"
                onClick={() => handleSocial('google')}
                className="w-full flex items-center justify-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-sm font-bold text-slate-700 py-3 rounded-lg transition"
              >
                <GoogleGlyph /> Continue with Google
              </button>
            )}

            {method === 'apple' && (
              <button
                type="button"
                onClick={() => handleSocial('apple')}
                className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-sm font-bold text-white py-3 rounded-lg transition"
              >
                <AppleGlyph /> Continue with Apple
              </button>
            )}

            {method === 'staffid' && (
              <form onSubmit={handleStaffSignin} className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    <ShieldCheckIcon size={14} className="inline text-teal-600 mr-1.5" />
                    Verified Staff Sign-in
                  </label>
                  <p className="text-xs text-slate-400 mb-2">
                    Doctors & nurses sign in with the unique Staff ID created by the Admin registry — not by email.
                  </p>
                  <div className="flex gap-2">
                    <input
                      value={staffRole === 'doctor' ? 'DOC' : 'NUR'}
                      disabled
                      className="w-16 px-3 py-3 rounded-lg bg-slate-100 text-sm font-mono font-bold text-slate-500 outline-none"
                    />
                    <input
                      inputMode="text"
                      value={staffId}
                      onChange={(e) => setStaffId(e.target.value.toUpperCase())}
                      placeholder="001"
                      className={fieldCls}
                    />
                  </div>
                  <div className="flex gap-2 mt-2">
                    {(['doctor', 'nurse'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => { setStaffRole(r); setStaffMatch(null) }}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${
                          staffRole === r ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300'
                        }`}
                      >
                        {r === 'doctor' ? 'Doctor' : 'Nurse'}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={staffChecking}
                  className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2"
                >
                  <ShieldCheckIcon size={16} /> {staffChecking ? 'Verifying…' : 'Sign in with Staff ID'}
                </button>
                {staffMatch && (
                  <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    Verified — <strong>{staffMatch.name}</strong> ({staffMatch.id}). Opening portal…
                  </p>
                )}
              </form>
            )}

            {(method === 'mobile' || method === 'email') && (
              <form onSubmit={handleSignin} className="space-y-3">
                <button
                  type="submit"
                  disabled={otpBusy}
                  className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition"
                >
                  {method === 'mobile'
                    ? otpBusy
                      ? 'Verifying…'
                      : 'Verify & Sign In'
                    : `Sign in as ${ROLE_LABELS[role]}`}
                </button>
              </form>
            )}

            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}
            {socialNotice && (
              <p className="text-xs text-teal-700 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
                {socialNotice}
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSignup} className="space-y-4">
            {createdUser ? (
              <div className="space-y-4">
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
                  <CheckCircleIcon size={20} className="text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-emerald-900 text-sm">Account created successfully</p>
                    <p className="text-xs text-emerald-700 mt-1">
                      Your unique username is <strong className="font-mono">{createdUser}</strong>.
                      It combines your name with the last 5 digits of your mobile so two people with
                      the same name never collide.
                    </p>
                    <p className="text-xs text-emerald-700 mt-1">
                      Registered role: {ROLE_LABELS[role]}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => router.push(ROLE_PORTALS[role])}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-lg transition"
                >
                  Continue to {ROLE_LABELS[role]} Portal
                </button>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    required
                    value={signup.fullName}
                    onChange={(e) => setSignup({ ...signup, fullName: e.target.value })}
                    placeholder="e.g. Anil Sharma"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Mobile Number</label>
                  <input
                    required
                    inputMode="numeric"
                    maxLength={10}
                    value={signup.mobile}
                    onChange={(e) => setSignup({ ...signup, mobile: e.target.value.replace(/\D/g, '') })}
                    placeholder="10-digit mobile"
                    className={fieldCls}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Date of Birth</label>
                    <input
                      type="date"
                      required
                      value={signup.dob}
                      onChange={(e) => setSignup({ ...signup, dob: e.target.value })}
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Gender</label>
                    <select
                      value={signup.gender}
                      onChange={(e) => setSignup({ ...signup, gender: e.target.value })}
                      className={`${fieldCls} bg-white`}
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Permanent Address
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={signup.address}
                    onChange={(e) => setSignup({ ...signup, address: e.target.value })}
                    placeholder="House no., village/area, district, state, PIN"
                    className={`${fieldCls} resize-none`}
                  />
                </div>

                {generatedUsername && (
                  <div className="bg-slate-900 rounded-xl px-4 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-teal-400">
                        Generated Username
                      </p>
                      <p className="text-sm font-mono font-bold text-white">{generatedUsername}</p>
                    </div>
                    <ShieldCheckIcon size={18} className="text-teal-400" />
                  </div>
                )}

                {error && (
                  <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2"
                >
                  <UserCheckIcon size={16} /> Create Account
                </button>
              </>
            )}
          </form>
        )}

        <div className="text-center mt-6">
          <Link href="/" className="text-sm text-slate-500 hover:text-teal-600 font-medium">
            ← Back to home
          </Link>
        </div>
      </div>
    </main>
  )
}
