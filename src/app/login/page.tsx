'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  UserCheckIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
  StethoscopeIcon,
  HospitalBuildingIcon,
} from '@/components/icons/MedicalIcons'
import { findVerifiedById, findVerifiedAdmin, type RegistryEntry } from '@/lib/registry'
import { registerPatientAccount, signInPatientByMobile, setActiveSession } from '@/lib/hms-store'
import { saveCapturedLocation } from '@/lib/attendance'
import { getOrCreateDeviceId } from '@/lib/device-id'

type Section = 'user' | 'staff' | 'admin'
type UserTab = 'signin' | 'signup'

interface SignupForm {
  fullName: string
  mobile: string
  dob: string
  gender: string
  address: string
}

const TESTIMONIALS = [
  {
    quote:
      '“Booking an OPD token and tracking my turn from home saved our family hours of waiting. Every consultation and lab report is seamless, clear, and right at our fingertips.”',
    name: 'Dr. O.P. Nag',
    role: 'General Medicine · MBBS, MD',
    org: 'Jeevan Hospital, Kondagaon',
    image: '/doctors/doctor-b.png',
  },
  {
    quote:
      '“From prenatal checkups to instant sonography and pathology reports, our digital portal keeps patients and care teams connected with complete clarity and privacy.”',
    name: 'Dr. Suman Nag',
    role: 'Gynaecology · MBBS, M.S.',
    org: 'Jeevan Hospital, Kondagaon',
    image: '/doctors/doctor-a.png',
  },
]

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )
  }
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  )
}

export default function LoginPage() {
  const router = useRouter()
  const [section, setSection] = useState<Section>('user')
  const [userTab, setUserTab] = useState<UserTab>('signin')
  const [slideIdx, setSlideIdx] = useState(0)

  // User section state
  const [loginMobile, setLoginMobile] = useState('')
  const [keepUpdated, setKeepUpdated] = useState(true)
  const [signup, setSignup] = useState<SignupForm>({
    fullName: '',
    mobile: '',
    dob: '',
    gender: 'Male',
    address: '',
  })
  const [createdUser, setCreatedUser] = useState<string | null>(null)
  const [userError, setUserError] = useState<string | null>(null)

  // Staff section state
  const [staffId, setStaffId] = useState('')
  const [staffPassword, setStaffPassword] = useState('')
  const [showStaffPass, setShowStaffPass] = useState(false)
  const [staffRole, setStaffRole] = useState<'doctor' | 'nurse' | 'receptionist' | 'pharmacist'>('doctor')
  const [staffChecking, setStaffChecking] = useState(false)
  const [staffMatch, setStaffMatch] = useState<RegistryEntry | null>(null)
  const [staffError, setStaffError] = useState<string | null>(null)

  // Admin section state
  const [adminId, setAdminId] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [showAdminPass, setShowAdminPass] = useState(false)
  const [adminChecking, setAdminChecking] = useState(false)
  const [adminError, setAdminError] = useState<string | null>(null)

  const generatedUsername =
    signup.fullName.trim() && signup.mobile.replace(/\D/g, '').length >= 5
      ? `${signup.fullName.trim().replace(/\s+/g, '').toLowerCase()}-${signup.mobile.replace(/\D/g, '').slice(-5)}`
      : null

  const activeSlide = TESTIMONIALS[slideIdx]

  const nextSlide = () => setSlideIdx((prev) => (prev + 1) % TESTIMONIALS.length)
  const prevSlide = () => setSlideIdx((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)

  const handleUserSignin = (e: React.FormEvent) => {
    e.preventDefault()
    setUserError(null)
    const clean = loginMobile.replace(/\D/g, '')
    if (clean.length !== 10) {
      setUserError('Please enter a valid 10-digit mobile number.')
      return
    }
    const found = signInPatientByMobile(clean)
    if (!found) {
      setUserError('No patient account found for this mobile number. Please click Sign Up to create your account.')
      return
    }
    router.push('/patient')
  }

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault()
    setUserError(null)
    const cleanMobile = signup.mobile.replace(/\D/g, '')
    if (!signup.fullName.trim() || cleanMobile.length !== 10) {
      setUserError('Please fill in your full name and a valid 10-digit mobile number.')
      return
    }
    const { account } = registerPatientAccount({
      fullName: signup.fullName,
      mobile: cleanMobile,
      dob: signup.dob,
      gender: signup.gender,
      address: signup.address,
    })
    setCreatedUser(account.username)
    router.push('/patient')
  }

  const staffPrefixMap = { doctor: 'DOC', nurse: 'NUR', receptionist: 'REC', pharmacist: 'PHAR' } as const
  const staffPortalMap = { doctor: '/doctor', nurse: '/reception', receptionist: '/reception', pharmacist: '/pharmacy' } as const

  const handleStaffSignin = (e: React.FormEvent) => {
    e.preventDefault()
    setStaffError(null)
    setStaffMatch(null)

    const prefix = staffPrefixMap[staffRole]
    const raw = staffId.trim().toUpperCase()
    if (!raw) {
      setStaffError('Enter your Staff ID number.')
      return
    }
    const fullId = raw.includes('-') ? raw : `${prefix}-${raw}`

    setStaffChecking(true)
    setTimeout(async () => {
      const found = findVerifiedById(fullId)
      if (!found || found.role !== staffRole || !found.verified) {
        setStaffChecking(false)
        setStaffError(
          `No verified ${staffRole} found for ${fullId}. Check with Admin to verify your ID.`,
        )
        return
      }
      if (found.password && staffPassword !== found.password) {
        setStaffChecking(false)
        setStaffError('Invalid password for this Staff ID.')
        return
      }

      // Enforce single-device sign-in for staff IDs (admin and doctors excluded)
      if (staffRole !== 'doctor') {
        try {
          const res = await fetch('/api/auth/device-session', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              staffId: found.id,
              role: staffRole,
              name: found.name,
              deviceId: getOrCreateDeviceId(),
            }),
          })
          if (!res.ok) {
            const data = (await res.json().catch(() => null)) as { error?: string } | null
            setStaffChecking(false)
            setStaffError(
              data?.error ??
                `${found.id} is already signed in on another device. Sign out there first or ask Admin to reset it.`,
            )
            return
          }
        } catch {
          // Non-fatal fallback for offline demo environments
        }
      }

      setStaffChecking(false)
      setStaffMatch(found)
      setActiveSession({
        role: staffRole,
        id: found.id,
        name: found.name,
        meta: found.meta,
      })

      // Automatically request location permission & capture GPS during staff login
      // (Attendance remains manual on /attendance and is optional for doctors)
      const portal = staffPortalMap[staffRole]
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        let navigated = false
        const go = () => {
          if (navigated) return
          navigated = true
          router.push(portal)
        }
        const fallbackTimer = window.setTimeout(go, 1500)
        navigator.geolocation.getCurrentPosition(
          (result) => {
            saveCapturedLocation({
              lat: result.coords.latitude,
              lng: result.coords.longitude,
              accuracy: result.coords.accuracy,
              capturedAt: new Date().toISOString(),
            })
            window.clearTimeout(fallbackTimer)
            go()
          },
          () => {
            window.clearTimeout(fallbackTimer)
            go()
          },
          { enableHighAccuracy: true, timeout: 4000, maximumAge: 0 },
        )
      } else {
        setTimeout(() => router.push(portal), 400)
      }
    }, 300)
  }

  const handleAdminSignin = (e: React.FormEvent) => {
    e.preventDefault()
    setAdminError(null)

    if (adminId.trim().toUpperCase() !== 'OPNAG') {
      setAdminError('Invalid Admin ID.')
      return
    }
    if (adminPassword !== '7974503182') {
      setAdminError('Invalid Admin password.')
      return
    }

    setAdminChecking(true)
    setTimeout(() => {
      const adminEntry = findVerifiedAdmin('OPNAG')
      setAdminChecking(false)
      setActiveSession({
        role: 'admin',
        id: adminEntry?.id || 'ADM-001',
        name: adminEntry?.name || 'Hospital Administrator',
      })
      router.push('/admin')
    }, 300)
  }

  const inputCls =
    'w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none transition'

  const portalBtnCls = (active: boolean) =>
    `w-full h-10 px-4 rounded-xl border text-[13px] font-medium flex items-center justify-center gap-2.5 transition ${
      active
        ? 'border-slate-900 bg-slate-50 text-slate-950 shadow-xs'
        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300'
    }`

  return (
    <main
      className="min-h-screen bg-[#f6f7f9] flex items-center justify-center p-4 sm:p-6 lg:p-10 text-slate-900"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(15, 23, 42, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.04) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    >
      <div className="w-full max-w-[1060px] lg:h-[700px] bg-white rounded-[28px] shadow-[0_24px_80px_rgba(15,23,42,0.08)] border border-slate-200/80 p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* LEFT VISUAL PANEL (Desktop only so mobile opens straight to login form) */}
        <div className="hidden lg:flex relative rounded-[20px] overflow-hidden h-[420px] lg:h-full bg-gradient-to-br from-[#0e3a3c] via-[#135c5e] to-[#0a232b] flex-col justify-between p-5 sm:p-6 select-none">
          {/* Atmospheric studio glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 24%, rgba(94, 234, 212, 0.32) 0%, transparent 55%), radial-gradient(circle at 80% 85%, rgba(56, 189, 248, 0.28) 0%, transparent 50%)',
            }}
          />

          {/* Doctor Portrait */}
          <div className="absolute inset-0 pointer-events-none">
            <Image
              src={activeSlide.image}
              alt={activeSlide.name}
              fill
              priority
              className="object-contain object-bottom scale-95 translate-y-2 drop-shadow-[0_20px_50px_rgba(0,0,0,0.45)] transition-opacity duration-300"
            />
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#071c22]/85 via-[#071c22]/25 to-transparent" />
          </div>

          {/* Top Bar */}
          <div className="relative z-10 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 px-3.5 py-2 rounded-full text-white transition"
            >
              <span className="w-6 h-6 rounded-lg bg-teal-400 text-slate-950 font-black text-xs flex items-center justify-center">
                +
              </span>
              <span className="text-xs font-semibold tracking-tight">Jeevan Hospital</span>
            </Link>

            <span className="text-[11px] font-medium text-white/80 bg-black/20 backdrop-blur-md border border-white/15 px-3 py-1.5 rounded-full">
              24×7 Care · Kondagaon
            </span>
          </div>

          {/* Frosted Glass Testimonial Card */}
          <div className="relative z-10 bg-white/15 backdrop-blur-xl border border-white/25 rounded-2xl p-5 sm:p-6 text-white shadow-2xl">
            <p className="text-[14px] sm:text-[15px] leading-relaxed text-white/95 font-normal">
              {activeSlide.quote}
            </p>

            <div className="mt-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-base sm:text-lg font-semibold tracking-tight text-white">
                  {activeSlide.name}
                </p>
                <p className="text-xs font-medium text-white/85 mt-0.5">{activeSlide.role}</p>
                <p className="text-[11px] text-white/65">{activeSlide.org}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous testimonial"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 border border-white/20 flex items-center justify-center text-white transition"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next testimonial"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 border border-white/20 flex items-center justify-center text-white transition"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT FORM PANEL */}
        <div className="flex flex-col justify-start lg:h-full lg:overflow-y-auto px-4 pt-4 pb-6 sm:px-10 sm:pt-7 lg:px-12">
          <div className="w-full max-w-[360px] mx-auto">
            {/* Compact Mobile Brand Header (desktop uses left panel) */}
            <div className="lg:hidden flex items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
              <Link href="/" className="inline-flex items-center gap-2 text-slate-900">
                <span className="w-7 h-7 rounded-lg bg-slate-900 text-white font-black text-sm flex items-center justify-center">
                  +
                </span>
                <span className="text-sm font-extrabold tracking-tight">Jeevan Hospital</span>
              </Link>
              <span className="text-[10px] font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full whitespace-nowrap">
                24×7 · Kondagaon
              </span>
            </div>

            {/* Top Segmented Pill Toggle */}
            <div className="flex justify-center mb-5 lg:mb-6">
              {section === 'user' ? (
                <div className="inline-flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => {
                      setUserTab('signin')
                      setUserError(null)
                      setCreatedUser(null)
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
                      userTab === 'signin'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUserTab('signup')
                      setUserError(null)
                      setCreatedUser(null)
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
                      userTab === 'signup'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 text-xs font-medium text-slate-700">
                  {section === 'staff' ? (
                    <>
                      <StethoscopeIcon size={14} className="text-teal-600" /> Staff Portal
                    </>
                  ) : (
                    <>
                      <ShieldCheckIcon size={14} className="text-slate-800" /> Admin Portal
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Heading */}
            <div className="text-center mb-6">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                {section === 'user'
                  ? userTab === 'signin'
                    ? 'Welcome back'
                    : 'Create an account'
                  : section === 'staff'
                    ? 'Staff sign in'
                    : 'Administrator login'}
              </h1>
              <p className="text-[13px] text-slate-500 mt-1.5">
                {section === 'user'
                  ? userTab === 'signin'
                    ? 'Enter your mobile number to access your patient portal.'
                    : 'Please enter your details to create a patient account.'
                  : section === 'staff'
                    ? 'Doctors and nurses sign in using your verified Staff ID.'
                    : 'Authorized hospital management access only.'}
              </p>
            </div>

            {/* Portal Switcher Stack (matches sample's stacked bordered buttons) */}
            <div className="space-y-2 mb-5">
              <button type="button" onClick={() => setSection('user')} className={portalBtnCls(section === 'user')}>
                <UserCheckIcon size={15} className="text-teal-600" />
                <span>Continue as Patient</span>
              </button>
              <button type="button" onClick={() => setSection('staff')} className={portalBtnCls(section === 'staff')}>
                <StethoscopeIcon size={15} className="text-sky-600" />
                <span>Continue as Staff (Doctor / Nurse)</span>
              </button>
              <button type="button" onClick={() => setSection('admin')} className={portalBtnCls(section === 'admin')}>
                <HospitalBuildingIcon size={15} className="text-slate-700" />
                <span>Continue as Administrator</span>
              </button>
            </div>

            {/* OR Divider */}
            <div className="relative flex items-center justify-center my-5">
              <div className="w-full border-t border-slate-200" />
              <span className="bg-white px-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                or
              </span>
              <div className="w-full border-t border-slate-200" />
            </div>

            {/* USER / PATIENT FORMS */}
            {section === 'user' && (
              <>
                {userTab === 'signin' ? (
                  <form onSubmit={handleUserSignin} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Mobile number
                      </label>
                      <input
                        inputMode="numeric"
                        maxLength={10}
                        value={loginMobile}
                        onChange={(e) => setLoginMobile(e.target.value.replace(/\D/g, ''))}
                        placeholder="Enter 10-digit mobile number"
                        className={inputCls}
                      />
                    </div>

                    {userError && (
                      <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                        {userError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full h-11 rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 hover:from-slate-700 hover:to-slate-900 text-white text-sm font-medium shadow-sm transition active:scale-[0.99]"
                    >
                      Sign in to Patient Portal
                    </button>

                    <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={keepUpdated}
                        onChange={(e) => setKeepUpdated(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                      />
                      <span className="text-[11px] leading-relaxed text-slate-500">
                        Receive SMS updates for OPD token status, lab reports, and appointment reminders.
                      </span>
                    </label>
                  </form>
                ) : createdUser ? (
                  <div className="space-y-4">
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
                      <CheckCircleIcon size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-emerald-900 text-sm">Account created</p>
                        <p className="text-xs text-emerald-700 mt-1">
                          Your username is <strong className="font-mono">{createdUser}</strong>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => router.push('/patient')}
                      className="w-full h-11 rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 hover:from-slate-700 hover:to-slate-900 text-white text-sm font-medium shadow-sm transition"
                    >
                      Continue to Patient Portal
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSignup} className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Full name</label>
                      <input
                        required
                        value={signup.fullName}
                        onChange={(e) => setSignup({ ...signup, fullName: e.target.value })}
                        placeholder="Enter your full name"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Mobile number</label>
                      <input
                        required
                        inputMode="numeric"
                        maxLength={10}
                        value={signup.mobile}
                        onChange={(e) => setSignup({ ...signup, mobile: e.target.value.replace(/\D/g, '') })}
                        placeholder="10-digit mobile number"
                        className={inputCls}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Date of birth</label>
                        <input
                          type="date"
                          required
                          value={signup.dob}
                          onChange={(e) => setSignup({ ...signup, dob: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Gender</label>
                        <select
                          value={signup.gender}
                          onChange={(e) => setSignup({ ...signup, gender: e.target.value })}
                          className={inputCls}
                        >
                          <option>Male</option>
                          <option>Female</option>
                          <option>Other</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Address</label>
                      <input
                        required
                        value={signup.address}
                        onChange={(e) => setSignup({ ...signup, address: e.target.value })}
                        placeholder="House no., village, district, PIN"
                        className={inputCls}
                      />
                    </div>

                    {generatedUsername && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Patient ID
                          </p>
                          <p className="text-xs font-mono font-semibold text-slate-900">{generatedUsername}</p>
                        </div>
                        <ShieldCheckIcon size={16} className="text-teal-600" />
                      </div>
                    )}

                    {userError && (
                      <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                        {userError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full h-11 rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 hover:from-slate-700 hover:to-slate-900 text-white text-sm font-medium shadow-sm transition active:scale-[0.99]"
                    >
                      Create an account
                    </button>
                  </form>
                )}

                <p className="text-center text-xs text-slate-500 mt-5">
                  {userTab === 'signin' ? (
                    <>
                      Don&apos;t have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setUserTab('signup')
                          setUserError(null)
                        }}
                        className="font-semibold text-slate-900 underline underline-offset-4 hover:text-teal-700"
                      >
                        Sign up
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setUserTab('signin')
                          setUserError(null)
                        }}
                        className="font-semibold text-slate-900 underline underline-offset-4 hover:text-teal-700"
                      >
                        Sign in
                      </button>
                    </>
                  )}
                </p>
              </>
            )}

            {/* STAFF FORM */}
            {section === 'staff' && (
              <form onSubmit={handleStaffSignin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Role</label>
                  <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
                    {(
                      [
                        { id: 'doctor', label: 'Doctor' },
                        { id: 'nurse', label: 'Nurse' },
                        { id: 'receptionist', label: 'Reception' },
                        { id: 'pharmacist', label: 'Pharmacy' },
                      ] as const
                    ).map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setStaffRole(r.id)
                          setStaffMatch(null)
                          setStaffError(null)
                        }}
                        className={`py-1.5 rounded-lg text-xs font-medium transition ${
                          staffRole === r.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Staff ID</label>
                  <div className="flex gap-2">
                    <input
                      value={staffPrefixMap[staffRole]}
                      disabled
                      className="w-16 h-11 px-3 rounded-xl bg-slate-100 text-xs font-mono font-semibold text-slate-500 border border-slate-200 text-center"
                    />
                    <input
                      inputMode="text"
                      value={staffId}
                      onChange={(e) => setStaffId(e.target.value.toUpperCase())}
                      placeholder="001"
                      className={`${inputCls} flex-1`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showStaffPass ? 'text' : 'password'}
                      value={staffPassword}
                      onChange={(e) => setStaffPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={`${inputCls} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowStaffPass((v) => !v)}
                      aria-label={showStaffPass ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      <EyeIcon open={showStaffPass} />
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={staffChecking}
                  className="w-full h-11 rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 hover:from-slate-700 hover:to-slate-900 disabled:opacity-60 text-white text-sm font-medium shadow-sm transition active:scale-[0.99]"
                >
                  {staffChecking ? 'Verifying…' : 'Sign in to Staff Portal'}
                </button>

                {staffMatch && (
                  <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                    Verified — <strong>{staffMatch.name}</strong> ({staffMatch.id}). Opening portal…
                  </p>
                )}

                {staffError && (
                  <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                    {staffError}
                  </p>
                )}
              </form>
            )}

            {/* ADMIN FORM */}
            {section === 'admin' && (
              <form onSubmit={handleAdminSignin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Admin ID</label>
                  <input
                    type="text"
                    value={adminId}
                    onChange={(e) => setAdminId(e.target.value)}
                    placeholder="Enter your Admin ID"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showAdminPass ? 'text' : 'password'}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={`${inputCls} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPass((v) => !v)}
                      aria-label={showAdminPass ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      <EyeIcon open={showAdminPass} />
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={adminChecking}
                  className="w-full h-11 rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 hover:from-slate-700 hover:to-slate-900 disabled:opacity-60 text-white text-sm font-medium shadow-sm transition active:scale-[0.99]"
                >
                  {adminChecking ? 'Authenticating…' : 'Sign in as Administrator'}
                </button>

                {adminError && (
                  <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                    {adminError}
                  </p>
                )}

                <p className="text-[11px] text-slate-400 text-center pt-1">
                  Secure access for authorized hospital administrators only.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
