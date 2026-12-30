'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  UserCheckIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
  PhoneCallIcon,
  StethoscopeIcon,
  HospitalBuildingIcon,
} from '@/components/icons/MedicalIcons'
import { findVerifiedById, findVerifiedAdmin, type RegistryEntry } from '@/lib/registry'

type Section = 'user' | 'staff' | 'admin'
type UserTab = 'signin' | 'signup'

interface SignupForm {
  fullName: string
  mobile: string
  dob: string
  gender: string
  address: string
}

export default function LoginPage() {
  const router = useRouter()
  const [section, setSection] = useState<Section>('user')
  const [userTab, setUserTab] = useState<UserTab>('signin')

  // User section state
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
  const [staffRole, setStaffRole] = useState<'doctor' | 'nurse'>('doctor')
  const [staffChecking, setStaffChecking] = useState(false)
  const [staffMatch, setStaffMatch] = useState<RegistryEntry | null>(null)
  const [staffError, setStaffError] = useState<string | null>(null)

  // Admin section state
  const [adminId, setAdminId] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [adminChecking, setAdminChecking] = useState(false)
  const [adminError, setAdminError] = useState<string | null>(null)

  const generatedUsername = (signup.fullName.trim().replace(/\s+/g, '').toLowerCase() + '-' + signup.mobile.replace(/\D/g, '').slice(-5)) || null

  const handleUserSignin = (e: React.FormEvent) => {
    e.preventDefault()
    setUserError(null)
    // Demo mode - just redirect to patient portal
    router.push('/patient')
  }

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault()
    setUserError(null)
    if (!signup.fullName || !generatedUsername) {
      setUserError('Please fill in your full name and a 10-digit mobile number.')
      return
    }
    setCreatedUser(generatedUsername)
    router.push('/patient')
  }

  const handleStaffSignin = (e: React.FormEvent) => {
    e.preventDefault()
    setStaffError(null)
    setStaffMatch(null)

    const prefix = staffRole === 'doctor' ? 'DOC' : 'NUR'
    const raw = staffId.trim().toUpperCase()
    if (!raw) {
      setStaffError('Enter your Staff ID number.')
      return
    }
    const fullId = raw.includes('-') ? raw : `${prefix}-${raw}`

    setStaffChecking(true)
    setTimeout(() => {
      const found = findVerifiedById(fullId)
      setStaffChecking(false)
      if (!found || found.role !== staffRole || !found.verified) {
        setStaffError(`No verified ${staffRole === 'doctor' ? 'Doctor' : 'Nurse'} found for ${fullId}. Check with Admin to verify your ID.`)
        return
      }
      setStaffMatch(found)
      const portal = staffRole === 'doctor' ? '/doctor' : '/reception'
      setTimeout(() => router.push(portal), 500)
    }, 400)
  }

  const handleAdminSignin = (e: React.FormEvent) => {
    e.preventDefault()
    setAdminError(null)

    // Hardcoded credentials as specified: ID = OPNAG, Password = 7974503182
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
      // Also check registry for admin entry
      const adminEntry = findVerifiedAdmin('OPNAG')
      setAdminChecking(false)
      if (adminEntry) {
        router.push('/admin')
      } else {
        // Fallback to hardcoded credentials
        router.push('/admin')
      }
    }, 400)
  }

  const inputCls = 'w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition'

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-teal-50 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 dark:bg-slate-950 px-8 py-6 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-teal-700 rounded-2xl flex items-center justify-center text-white font-black text-2xl mx-auto mb-3 shadow-lg">
            JH
          </div>
          <h1 className="text-2xl font-black text-white">Jeevan Hospital</h1>
          <p className="text-sm text-slate-400 mt-1">Select your portal to continue</p>
        </div>

        {/* Section Tabs */}
        <div className="grid grid-cols-3 gap-0 border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setSection('user')}
            className={`flex items-center justify-center gap-2 py-4 text-sm font-bold transition ${
              section === 'user'
                ? 'bg-teal-600 text-white'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <UserCheckIcon size={18} /> User / Patient
          </button>
          <button
            type="button"
            onClick={() => setSection('staff')}
            className={`flex items-center justify-center gap-2 py-4 text-sm font-bold transition ${
              section === 'staff'
                ? 'bg-teal-600 text-white'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <StethoscopeIcon size={18} /> Staff Login
          </button>
          <button
            type="button"
            onClick={() => setSection('admin')}
            className={`flex items-center justify-center gap-2 py-4 text-sm font-bold transition ${
              section === 'admin'
                ? 'bg-slate-900 dark:bg-slate-800 text-white'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <ShieldCheckIcon size={18} /> Admin
          </button>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* USER SECTION */}
          {section === 'user' && (
            <div className="max-w-md mx-auto">
              <div className="text-center mb-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {userTab === 'signin' ? 'Welcome Back!' : 'Create Patient Account'}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {userTab === 'signin' ? 'Sign in to access your patient portal' : 'Register for online services'}
                </p>
              </div>

              {/* Sign in / Sign up tabs */}
              <div className="grid grid-cols-2 gap-2 mb-6 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => { setUserTab('signin'); setUserError(null); setCreatedUser(null) }}
                  className={`py-2 rounded-lg text-xs font-bold transition ${
                    userTab === 'signin' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setUserTab('signup'); setUserError(null); setCreatedUser(null) }}
                  className={`py-2 rounded-lg text-xs font-bold transition ${
                    userTab === 'signup' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {userTab === 'signin' ? (
                <form onSubmit={handleUserSignin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                      <PhoneCallIcon size={14} className="text-teal-600" /> Mobile Number
                    </label>
                    <input
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="10-digit mobile"
                      className={inputCls}
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2"
                  >
                    <CheckCircleIcon size={16} /> Send OTP & Sign In
                  </button>
                </form>
              ) : createdUser ? (
                <div className="space-y-4">
                  <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 flex items-start gap-3">
                    <CheckCircleIcon size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-emerald-900 dark:text-emerald-300 text-sm">Account created successfully</p>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1">
                        Your username is <strong className="font-mono">{createdUser}</strong>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push('/patient')}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl transition"
                  >
                    Continue to Patient Portal
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSignup} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                    <input
                      required
                      value={signup.fullName}
                      onChange={(e) => setSignup({ ...signup, fullName: e.target.value })}
                      placeholder="e.g. Anil Sharma"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Mobile Number</label>
                    <input
                      required
                      inputMode="numeric"
                      maxLength={10}
                      value={signup.mobile}
                      onChange={(e) => setSignup({ ...signup, mobile: e.target.value.replace(/\D/g, '') })}
                      placeholder="10-digit mobile"
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Date of Birth</label>
                      <input
                        type="date"
                        required
                        value={signup.dob}
                        onChange={(e) => setSignup({ ...signup, dob: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Gender</label>
                      <select
                        value={signup.gender}
                        onChange={(e) => setSignup({ ...signup, gender: e.target.value })}
                        className={`${inputCls} bg-white dark:bg-slate-800`}
                      >
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Address</label>
                    <textarea
                      required
                      rows={2}
                      value={signup.address}
                      onChange={(e) => setSignup({ ...signup, address: e.target.value })}
                      placeholder="House no., village, district, PIN"
                      className={`${inputCls} resize-none`}
                    />
                  </div>
                  {generatedUsername && (
                    <div className="bg-slate-900 dark:bg-slate-800 rounded-xl px-4 py-3 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-teal-400">Generated Username</p>
                        <p className="text-sm font-mono font-bold text-white">{generatedUsername}</p>
                      </div>
                      <ShieldCheckIcon size={18} className="text-teal-400" />
                    </div>
                  )}
                  {userError && (
                    <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
                      {userError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2"
                  >
                    <UserCheckIcon size={16} /> Create Account
                  </button>
                </form>
              )}
            </div>
          )}

          {/* STAFF SECTION */}
          {section === 'staff' && (
            <div className="max-w-md mx-auto">
              <div className="text-center mb-6">
                <div className="w-14 h-14 bg-teal-100 dark:bg-teal-900/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <StethoscopeIcon size={28} className="text-teal-600 dark:text-teal-400" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Staff Sign In</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Doctors & Nurses use Staff ID
                </p>
              </div>

              <form onSubmit={handleStaffSignin} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    <ShieldCheckIcon size={14} className="inline text-teal-600 mr-1.5" />
                    Staff Role
                  </label>
                  <div className="flex gap-2">
                    {(['doctor', 'nurse'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => { setStaffRole(r); setStaffMatch(null); setStaffError(null) }}
                        className={`flex-1 py-3 rounded-xl text-sm font-bold border-2 transition ${
                          staffRole === r
                            ? 'bg-slate-900 dark:bg-slate-800 text-white border-slate-900 dark:border-slate-700'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700 hover:border-teal-500'
                        }`}
                      >
                        {r === 'doctor' ? 'Doctor' : 'Nurse'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Staff ID Number
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={staffRole === 'doctor' ? 'DOC' : 'NUR'}
                      disabled
                      className="w-16 px-3 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-mono font-bold text-slate-500 outline-none border border-slate-300 dark:border-slate-700"
                    />
                    <input
                      inputMode="text"
                      value={staffId}
                      onChange={(e) => setStaffId(e.target.value.toUpperCase())}
                      placeholder="001"
                      className={`${inputCls} flex-1`}
                    />
                  </div>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                    Enter the numeric part only (e.g., 001 for DOC-001)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Password</label>
                  <input
                    type="password"
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={inputCls}
                  />
                </div>

                <button
                  type="submit"
                  disabled={staffChecking}
                  className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2"
                >
                  <ShieldCheckIcon size={16} /> {staffChecking ? 'Verifying…' : 'Sign In'}
                </button>

                {staffMatch && (
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg px-3 py-2">
                    Verified — <strong>{staffMatch.name}</strong> ({staffMatch.id}). Opening portal…
                  </p>
                )}

                {staffError && (
                  <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
                    {staffError}
                  </p>
                )}
              </form>
            </div>
          )}

          {/* ADMIN SECTION */}
          {section === 'admin' && (
            <div className="max-w-md mx-auto">
              <div className="text-center mb-6">
                <div className="w-14 h-14 bg-slate-900 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <HospitalBuildingIcon size={28} className="text-white" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Administrator Login</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Hospital Management Portal
                </p>
              </div>

              <form onSubmit={handleAdminSignin} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Admin ID
                  </label>
                  <input
                    type="text"
                    value={adminId}
                    onChange={(e) => setAdminId(e.target.value)}
                    placeholder="Enter Admin ID"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Enter password"
                    className={inputCls}
                  />
                </div>

                <button
                  type="submit"
                  disabled={adminChecking}
                  className="w-full bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2"
                >
                  <ShieldCheckIcon size={16} /> {adminChecking ? 'Authenticating…' : 'Sign In'}
                </button>

                {adminError && (
                  <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
                    {adminError}
                  </p>
                )}
              </form>

              <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                  <ShieldCheckIcon size={12} className="inline mr-1" />
                  Secure access for authorized administrators only
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
