'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { PhoneCallIcon } from '@/components/icons/MedicalIcons'

const slides = [
  {
    name: 'Dr. O.P. Nag',
    role: 'MBBS (Raipur Medical College) · MD Medicine (SMS Jaipur)',
    reg: 'General Medicine',
    photo: '/doctors/doctor-b.png',
    quote: 'Specialist care for Asthma, Blood Pressure, Diabetes, Heart, Kidney, Epilepsy, Stroke, Skin, Joint Pain, Digestive, Migraine & Urinary conditions.',
    hospital: 'Jeevan Hospital · Kondagaon'
  },
  {
    name: 'Dr. Suman Nag',
    role: 'MBBS (Pt. J.N.M., Raipur)',
    reg: 'Gynaecologist (स्त्री रोग विशेषज्ञ)',
    photo: '/doctors/doctor-a.png',
    quote: 'Dedicated Obstetrics & Gynaecology care at Jeevan Hospital, Kondagaon.',
    hospital: 'Jeevan Hospital · Kondagaon'
  }
]

export default function AuthSection() {
  const router = useRouter()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [mobile, setMobile] = useState('')

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [])

  const slide = slides[currentSlide]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    router.push('/patient')
  }

  return (
    <section id="auth-section" className="py-16 bg-slate-50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12">

          {/* Left: Doctor Photo Slider with Glass Quote Card */}
          <div className="lg:col-span-6 relative min-h-[420px] lg:min-h-[580px] bg-gradient-to-br from-teal-500 via-sky-600 to-indigo-600 flex items-end overflow-hidden p-6 sm:p-10">
            <div className="absolute inset-0 bg-black/10 z-10" />

            {/* Background doctor image */}
            <div className="absolute inset-0 flex items-end justify-center">
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
              <Image
                src={slide.photo}
                alt={slide.name}
                fill
                className="object-contain object-bottom drop-shadow-2xl transition-all duration-700 transform scale-105"
              />
            </div>

            {/* Top Badge */}
            <div className="absolute top-6 left-6 z-20 bg-white/20 backdrop-blur-md border border-white/30 text-white text-xs font-black uppercase tracking-wider px-4 py-2 rounded-full">
              {slide.hospital}
            </div>

            {/* Floating Glass Quote Card */}
            <div className="relative z-20 w-full bg-white/15 backdrop-blur-xl border border-white/30 rounded-3xl p-6 text-white shadow-2xl">
              <p className="text-sm sm:text-base font-medium leading-relaxed italic mb-4">
                {slide.quote}
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-black text-base">{slide.name}</h4>
                  <p className="text-xs text-teal-100 font-semibold">{slide.role} · Reg. {slide.reg}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))}
                    className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center text-white transition backdrop-blur-md"
                    aria-label="Previous doctor"
                  >
                    ←
                  </button>
                  <button
                    onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
                    className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center text-white transition backdrop-blur-md"
                    aria-label="Next doctor"
                  >
                    →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Clean Auth Form */}
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
            <div className="max-w-md mx-auto w-full">

              {/* Tabs */}
              <div className="flex justify-center mb-8">
                <div className="bg-slate-100 p-1.5 rounded-full inline-flex gap-1 border border-slate-200">
                  <button
                    onClick={() => setAuthMode('signin')}
                    className={`px-6 py-2 rounded-full text-xs font-black transition-all ${
                      authMode === 'signin'
                        ? 'bg-white text-slate-900 shadow-md'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    onClick={() => setAuthMode('signup')}
                    className={`px-6 py-2 rounded-full text-xs font-black transition-all ${
                      authMode === 'signup'
                        ? 'bg-white text-slate-900 shadow-md'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              </div>

              <div className="text-center mb-8">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                  {authMode === 'signup' ? 'Create an account' : 'Welcome back'}
                </h3>
                <p className="text-xs text-slate-500 mt-1.5 font-medium">
                  {authMode === 'signup'
                    ? 'Please enter your details to register for OPD & portals.'
                    : 'Access your patient portal, lab reports & appointments.'}
                </p>
              </div>

              {/* Quick OAuth buttons */}
              <div className="space-y-3 mb-6">
                <button
                  type="button"
                  onClick={() => router.push('/patient')}
                  className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-slate-200 hover:border-slate-300 rounded-2xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 transition shadow-sm"
                >
                  <span>🌐</span> Continue with Google
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/patient')}
                  className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-slate-200 hover:border-slate-300 rounded-2xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 transition shadow-sm"
                >
                  <span>📱</span> Continue with Mobile OTP
                </button>
              </div>

              <div className="relative flex py-2 items-center mb-6">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-4 text-slate-400 text-[10px] font-black uppercase tracking-widest">or email</span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {authMode === 'signup' && (
                  <div>
                    <label className="block text-[11px] font-black text-slate-700 uppercase tracking-wider mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-xs outline-none transition font-medium"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-black text-slate-700 uppercase tracking-wider mb-1.5">
                    Email Address or Phone
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="name@example.com or mobile"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-xs outline-none transition font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black text-slate-700 uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-xs outline-none transition font-medium"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full btn-gradient py-3.5 px-4 rounded-2xl text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-teal-500/25 transition active:scale-[0.98]"
                >
                  {authMode === 'signup' ? 'Create an account' : 'Sign in to Portal'}
                </button>
              </form>

              <div className="mt-8 text-center text-xs text-slate-500">
                {authMode === 'signup' ? (
                  <p>
                    Already have an account?{' '}
                    <button
                      onClick={() => setAuthMode('signin')}
                      className="font-black text-teal-600 hover:underline"
                    >
                      Sign in
                    </button>
                  </p>
                ) : (
                  <p>
                    Don't have an account?{' '}
                    <button
                      onClick={() => setAuthMode('signup')}
                      className="font-black text-teal-600 hover:underline"
                    >
                      Sign up
                    </button>
                  </p>
                )}
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
