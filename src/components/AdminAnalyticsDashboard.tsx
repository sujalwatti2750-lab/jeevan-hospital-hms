'use client'

import { useState } from 'react'
import {
  UserCheckIcon,
  CalendarIcon,
  ActivityIcon,
  StethoscopeIcon,
} from '@/components/icons/MedicalIcons'
import { useHmsState } from '@/lib/hms-store'

type Period = 'day' | 'week' | 'month'
type MetricMode = 'recovered' | 'opd' | 'admissions'

interface AdminAnalyticsDashboardProps {
  onOpenTab?: (tabId: string) => void
}

const KPI_DATA: Record<
  Period,
  {
    newPatients: { value: string; delta: string; bars: number[] }
    appointments: { value: string; delta: string; bars: number[] }
    earnings: { value: string; delta: string; bars: number[] }
    operations: { value: string; delta: string; bars: number[] }
    totalPeople: number
  }
> = {
  day: {
    newPatients: { value: '28', delta: '+14%', bars: [30, 42, 38, 60, 52, 78, 92] },
    appointments: { value: '64', delta: '+18%', bars: [28, 45, 55, 48, 72, 82, 95] },
    earnings: { value: '₹18.4k', delta: '+12%', bars: [35, 40, 58, 50, 68, 84, 90] },
    operations: { value: '11', delta: '+9%', bars: [25, 35, 48, 44, 65, 76, 88] },
    totalPeople: 75,
  },
  week: {
    newPatients: { value: '129', delta: '+13%', bars: [34, 48, 52, 66, 74, 80, 96] },
    appointments: { value: '412', delta: '+16%', bars: [38, 44, 62, 58, 75, 86, 94] },
    earnings: { value: '₹1.28L', delta: '+19%', bars: [30, 50, 54, 68, 72, 85, 98] },
    operations: { value: '54', delta: '+11%', bars: [28, 42, 56, 52, 70, 78, 90] },
    totalPeople: 218,
  },
  month: {
    newPatients: { value: '492', delta: '+21%', bars: [40, 52, 60, 72, 68, 88, 100] },
    appointments: { value: '1,650', delta: '+15%', bars: [44, 54, 64, 70, 80, 90, 96] },
    earnings: { value: '₹5.42L', delta: '+24%', bars: [36, 48, 62, 74, 78, 88, 98] },
    operations: { value: '201', delta: '+14%', bars: [32, 46, 58, 64, 74, 84, 92] },
    totalPeople: 492,
  },
}

const MONTHLY_SERIES: Record<MetricMode, { label: string; unit: string; values: number[] }> = {
  recovered: {
    label: 'Recovered',
    unit: 'recovered',
    values: [48, 96, 62, 86, 54, 112, 46, 74, 88, 108, 36, 68],
  },
  opd: {
    label: 'OPD Visits',
    unit: 'OPD visits',
    values: [140, 185, 162, 198, 174, 236, 155, 190, 212, 248, 168, 220],
  },
  admissions: {
    label: 'Admissions',
    unit: 'admitted',
    values: [24, 38, 29, 34, 27, 46, 22, 31, 36, 44, 26, 39],
  },
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const DONUT_SEGMENTS = [
  { label: 'Cardiology', pct: 32, color: '#f97316' },
  { label: 'Diabetes', pct: 25, color: '#84cc16' },
  { label: 'Orthopedics', pct: 21, color: '#38bdf8' },
  { label: 'Asthma & Gen.', pct: 22, color: '#8b5cf6' },
]

interface AppointmentRow {
  id: string
  initials: string
  avatarBg: string
  name: string
  dept: string
  doctor: string
  status: 'First visit' | 'Follow-up' | 'Discharge summary' | 'Critical'
  date: string
  time: string
  payment: 'Paid' | 'Pending'
}

const RECENT_ROWS: AppointmentRow[] = [
  {
    id: 'APT-201',
    initials: 'AS',
    avatarBg: 'bg-teal-100 text-teal-800',
    name: 'Anil Sharma',
    dept: 'Cardiology',
    doctor: 'Dr. Suman Nag',
    status: 'First visit',
    date: 'Dec 31',
    time: '09:30 AM',
    payment: 'Paid',
  },
  {
    id: 'APT-202',
    initials: 'LD',
    avatarBg: 'bg-rose-100 text-rose-800',
    name: 'Lakshmi Devi',
    dept: 'Cardiology · CCU',
    doctor: 'Dr. Suman Nag',
    status: 'Critical',
    date: 'Dec 31',
    time: '10:15 AM',
    payment: 'Pending',
  },
  {
    id: 'APT-203',
    initials: 'RV',
    avatarBg: 'bg-amber-100 text-amber-800',
    name: 'Ramesh Verma',
    dept: 'Diabetes Care',
    doctor: 'Dr. O.P. Nag',
    status: 'Follow-up',
    date: 'Dec 31',
    time: '11:00 AM',
    payment: 'Paid',
  },
  {
    id: 'APT-204',
    initials: 'KS',
    avatarBg: 'bg-emerald-100 text-emerald-800',
    name: 'Kavita Singh',
    dept: 'General Medicine',
    doctor: 'Dr. O.P. Nag',
    status: 'Discharge summary',
    date: 'Dec 30',
    time: '04:30 PM',
    payment: 'Paid',
  },
  {
    id: 'APT-205',
    initials: 'MG',
    avatarBg: 'bg-sky-100 text-sky-800',
    name: 'Mohan Gupta',
    dept: 'Pulmonology',
    doctor: 'Dr. O.P. Nag',
    status: 'First visit',
    date: 'Dec 30',
    time: '05:15 PM',
    payment: 'Pending',
  },
]

const STATUS_BADGE: Record<AppointmentRow['status'], string> = {
  'First visit': 'bg-sky-50 text-sky-700 border border-sky-200/70',
  'Follow-up': 'bg-amber-50 text-amber-700 border border-amber-200/70',
  'Discharge summary': 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
  Critical: 'bg-rose-50 text-rose-700 border border-rose-200/70',
}

function BoltIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
    </svg>
  )
}

export default function AdminAnalyticsDashboard({ onOpenTab }: AdminAnalyticsDashboardProps) {
  const hms = useHmsState()
  const [period, setPeriod] = useState<Period>('day')
  const [metricMode, setMetricMode] = useState<MetricMode>('recovered')
  const [activeMonth, setActiveMonth] = useState<number>(5) // June highlighted by default
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [paymentFilter, setPaymentFilter] = useState<string>('all')

  const paidRev = hms.invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + i.amount, 0)
  const pendingCallbacksCount = hms.callbacks.filter((c) => c.status === 'pending').length
  const baseKpi = KPI_DATA[period]
  const kpi = period === 'day'
    ? {
        ...baseKpi,
        newPatients: { ...baseKpi.newPatients, value: String(hms.appointments.length) },
        appointments: { ...baseKpi.appointments, value: String(hms.appointments.filter((a) => a.status !== 'completed' && a.status !== 'no_show').length) },
        earnings: { ...baseKpi.earnings, value: `₹${paidRev.toLocaleString('en-IN')}` },
        operations: { ...baseKpi.operations, value: String(hms.labOrders.length + hms.prescriptions.length) },
        totalPeople: hms.appointments.length + pendingCallbacksCount,
      }
    : baseKpi

  const series = MONTHLY_SERIES[metricMode]
  const maxVal = Math.max(...series.values)

  const liveRows: AppointmentRow[] = hms.appointments.slice().reverse().map((a) => ({
    id: a.id,
    initials: a.name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join(''),
    avatarBg: a.status === 'with_doctor' ? 'bg-teal-100 text-teal-800' : a.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-800',
    name: a.name,
    dept: `${a.dept} · Token #${a.token}`,
    doctor: a.doctor,
    status: a.status === 'completed' ? 'Discharge summary' : a.status === 'with_doctor' ? 'Follow-up' : 'First visit',
    date: a.date,
    time: a.time,
    payment: a.payment === 'paid' || a.payment === 'online' ? 'Paid' : 'Pending',
  }))

  const filteredRows = (liveRows.length > 0 ? liveRows : RECENT_ROWS).filter((r) => {
    const matchStatus = statusFilter === 'all' || r.status === statusFilter
    const matchPay = paymentFilter === 'all' || r.payment === paymentFilter
    return matchStatus && matchPay
  })

  // Donut SVG geometry (radius 44, circumference ~276.46)
  const radius = 44
  const circumference = 2 * Math.PI * radius
  let cumulativePct = 0

  return (
    <div className="space-y-6">
      {/* 1. DARK EMERALD HERO KPI BANNER (Cliniva Style) */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0c1410] via-[#122015] to-[#1f3b19] p-6 sm:p-7 text-white shadow-xl">
        {/* Subtle ambient emerald highlight */}
        <div
          className="pointer-events-none absolute -top-24 right-10 h-64 w-64 rounded-full opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, #84cc16 0%, transparent 70%)' }}
        />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Dashboard</h2>
            <p className="text-xs sm:text-sm text-white/65 mt-1">
              Modern analytics overview for Jeevan Hospital &amp; clinic operations.
            </p>
          </div>

          <div className="inline-flex self-start items-center bg-white/10 backdrop-blur-md border border-white/10 p-1 rounded-xl">
            {(
              [
                { id: 'day', label: 'Today' },
                { id: 'week', label: 'Week' },
                { id: 'month', label: 'Month' },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  period === p.id
                    ? 'bg-[#84cc16] text-slate-950 shadow-sm'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Translucent Dark KPI Cards with 7-Bar Rising Sparklines */}
        <div className="relative grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">
          {[
            {
              label: 'New Patients',
              value: kpi.newPatients.value,
              delta: kpi.newPatients.delta,
              bars: kpi.newPatients.bars,
              barColor: 'from-lime-400 to-lime-500/30',
              icon: <UserCheckIcon size={16} className="text-lime-300" />,
            },
            {
              label: 'Appointments',
              value: kpi.appointments.value,
              delta: kpi.appointments.delta,
              bars: kpi.appointments.bars,
              barColor: 'from-violet-400 to-violet-500/30',
              icon: <CalendarIcon size={16} className="text-violet-300" />,
            },
            {
              label: 'Earnings',
              value: kpi.earnings.value,
              delta: kpi.earnings.delta,
              bars: kpi.earnings.bars,
              barColor: 'from-sky-400 to-sky-500/30',
              icon: <ActivityIcon size={16} className="text-sky-300" />,
            },
            {
              label: 'Lab & Operations',
              value: kpi.operations.value,
              delta: kpi.operations.delta,
              bars: kpi.operations.bars,
              barColor: 'from-orange-400 to-orange-500/30',
              icon: <StethoscopeIcon size={16} className="text-orange-300" />,
            },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-2xl bg-white/[0.06] border border-white/[0.11] backdrop-blur-md p-4 flex flex-col justify-between min-h-[126px] hover:bg-white/[0.09] transition"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
                    {card.icon}
                  </span>
                  <span className="text-xs font-medium text-white/85">{card.label}</span>
                </div>
                <span className="text-[10px] font-bold text-lime-300 bg-lime-400/15 px-2 py-0.5 rounded-full">
                  {card.delta}
                </span>
              </div>

              <div className="flex items-end justify-between gap-3 mt-5">
                <span className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  {card.value}
                </span>
                <div className="flex items-end gap-1 h-11">
                  {card.bars.map((h, i) => (
                    <span
                      key={i}
                      className={`w-2 rounded-t-sm bg-gradient-to-t ${card.barColor} transition-all duration-300`}
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. INTERACTIVE MONTHLY PATIENTS BAR CHART + CAPACITY ARC GAUGE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Monthly Bar Chart */}
        <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900">Patients</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Click any month bar to inspect activity · Peak hours 10:00–12:30 PM
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex bg-slate-100 p-1 rounded-xl">
                {(
                  [
                    { id: 'recovered', label: 'Recovered' },
                    { id: 'opd', label: 'OPD Visits' },
                    { id: 'admissions', label: 'Admissions' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMetricMode(m.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                      metricMode === m.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="relative pt-10">
            <div className="grid grid-cols-12 gap-2 sm:gap-3 items-end h-52">
              {series.values.map((val, idx) => {
                const isActive = idx === activeMonth
                const pct = Math.max(18, Math.round((val / maxVal) * 100))
                return (
                  <button
                    key={MONTHS[idx]}
                    type="button"
                    onClick={() => setActiveMonth(idx)}
                    className="group relative flex flex-col items-center h-full justify-end focus:outline-none"
                  >
                    {/* Track backdrop */}
                    <div className="relative w-full max-w-[34px] h-full rounded-xl bg-slate-100/80 flex items-end overflow-visible">
                      {isActive && (
                        <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap bg-slate-950 text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg shadow-lg">
                          {val} {series.unit}
                          <span className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 rotate-45 bg-slate-950" />
                        </div>
                      )}
                      <div
                        className={`w-full rounded-xl transition-all duration-300 ${
                          isActive
                            ? 'bg-slate-950 shadow-md'
                            : 'bg-[#86a9db] group-hover:bg-[#6a93cf]'
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span
                      className={`text-[11px] mt-2.5 font-medium ${
                        isActive ? 'text-slate-950 font-bold' : 'text-slate-400'
                      }`}
                    >
                      {MONTHS[idx]}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Semi-Circle Working Hours / Department Load Gauge */}
        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Working hours</h3>
            <span className="text-xs font-medium text-slate-500 border border-slate-200 rounded-lg px-2.5 py-1">
              Week
            </span>
          </div>

          <div className="relative flex flex-col items-center justify-center my-4">
            <svg viewBox="0 0 200 115" className="w-full max-w-[230px]">
              {/* Background arc */}
              <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="16"
                strokeLinecap="round"
              />
              {/* Segment 1: Patient reception (65%) */}
              <path
                d="M 20 100 A 80 80 0 0 1 114 21"
                fill="none"
                stroke="#86a9db"
                strokeWidth="16"
                strokeLinecap="round"
              />
              {/* Segment 2: Diagnostics & Lab (25%) */}
              <path
                d="M 122 23 A 80 80 0 0 1 164 52"
                fill="none"
                stroke="#dbeafe"
                strokeWidth="16"
                strokeLinecap="round"
              />
              {/* Segment 3: Online & Follow-ups (10%) */}
              <path
                d="M 170 60 A 80 80 0 0 1 180 100"
                fill="none"
                stroke="#e9d5ff"
                strokeWidth="16"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute bottom-2 text-center">
              <p className="text-3xl font-bold tracking-tight text-slate-900">40</p>
              <p className="text-xs text-slate-400 font-medium">Total hours</p>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            {[
              { hrs: '26', label: 'OPD & Patient reception', dot: 'bg-[#86a9db]' },
              { hrs: '10', label: 'Diagnostics & Lab reports', dot: 'bg-[#bfdbfe]' },
              { hrs: '4', label: 'Emergency & Tele-consults', dot: 'bg-[#e9d5ff]' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                  <span className="font-bold text-slate-900 w-5">{item.hrs}</span>
                  <span className="text-slate-500">{item.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. CLINIVA 3-COLUMN BENTO: PATIENT DONUT + APPOINTMENTS TIMELINE + AI SMART INSIGHTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Patient Chart Donut */}
        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 mb-5">Patient Chart</h3>
          <div className="flex items-center justify-between gap-4">
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="16"
                />
                {DONUT_SEGMENTS.map((seg) => {
                  const dash = (seg.pct / 100) * circumference
                  const gap = 4
                  const offset = -(cumulativePct / 100) * circumference
                  cumulativePct += seg.pct
                  return (
                    <circle
                      key={seg.label}
                      cx="60"
                      cy="60"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="16"
                      strokeLinecap="round"
                      strokeDasharray={`${Math.max(0, dash - gap)} ${circumference}`}
                      strokeDashoffset={offset}
                    />
                  )
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-bold text-slate-900">{kpi.totalPeople}</span>
                <span className="text-[10px] font-medium text-slate-400">Total People</span>
              </div>
            </div>

            <div className="space-y-3 flex-1 min-w-0">
              {DONUT_SEGMENTS.map((seg) => (
                <div key={seg.label}>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <span
                      className="w-2 h-2 rounded-xs shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="truncate">{seg.label}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 pl-3.5">{seg.pct}%</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Appointments Timeline */}
        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Appointments</h3>
            <span className="text-xs font-medium text-slate-400">Dec 2026</span>
          </div>

          <div className="space-y-4">
            {/* Days Header */}
            <div className="grid grid-cols-7 text-center text-[10px] text-slate-400 font-medium pl-14">
              {[
                { d: 'Mon', n: '28' },
                { d: 'Tue', n: '29' },
                { d: 'Wed', n: '30' },
                { d: 'Thu', n: '31', today: true },
                { d: 'Fri', n: '1' },
                { d: 'Sat', n: '2' },
                { d: 'Sun', n: '3' },
              ].map((day) => (
                <div key={day.d} className={day.today ? 'text-slate-900 font-bold' : ''}>
                  <div>{day.d}</div>
                  <div
                    className={`mt-0.5 mx-auto w-5 h-5 rounded-full flex items-center justify-center ${
                      day.today ? 'bg-slate-900 text-white' : ''
                    }`}
                  >
                    {day.n}
                  </div>
                </div>
              ))}
            </div>

            {/* Time Slots */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-medium text-slate-400 w-12 shrink-0">09:00 AM</span>
                <div className="flex-1 bg-[#84cc16] text-slate-950 rounded-full px-3 py-1.5 flex items-center gap-2 shadow-xs">
                  <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                    SN
                  </span>
                  <span className="text-[11px] font-bold truncate">Cardiology OPD Rounds</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[10px] font-medium text-slate-400 w-12 shrink-0">10:00 AM</span>
                <div className="flex-1 pl-6">
                  <div className="bg-lime-100 border border-lime-200 text-slate-800 rounded-full px-3 py-1.5 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-teal-700 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                      ON
                    </span>
                    <span className="text-[11px] font-semibold truncate">Sonography &amp; Lab Review</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[10px] font-medium text-slate-400 w-12 shrink-0">11:00 AM</span>
                <div className="flex-1 pl-2">
                  <div className="bg-slate-100 border border-slate-200 text-slate-700 rounded-full px-3 py-1.5 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-sky-600 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                      PV
                    </span>
                    <span className="text-[11px] font-semibold truncate">IPD Ward Handoff</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Smart Insights */}
        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">AI Smart insights</h3>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </span>
          </div>

          <div className="space-y-4">
            {[
              {
                lead: 'High OPD activity:',
                body: 'Cardiology & Diabetes account for 57% of today’s visits with 18 min avg wait.',
              },
              {
                lead: 'Bed occupancy alert:',
                body: '1 critical case in CCU-04 (Lakshmi Devi) — nurse round scheduled at 11:00 AM.',
              },
              {
                lead: 'Diagnostics compliance:',
                body: 'All Sonography PC-PNDT Form F verifications are up to date for today’s queue.',
              },
            ].map((insight, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-900 flex items-center justify-center shrink-0 mt-0.5">
                  <BoltIcon />
                </span>
                <p className="text-xs leading-relaxed text-slate-600">
                  <strong className="text-slate-900 font-semibold">{insight.lead}</strong> {insight.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. RECENT OPERATIONS & APPOINTMENTS TABLE */}
      <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Appointments &amp; Operations</h3>
            <p className="text-xs text-slate-400 mt-0.5">Live patient visits, ward status, and billing</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white outline-none focus:border-slate-400"
            >
              <option value="all">Status: All</option>
              <option value="First visit">First visit</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Discharge summary">Discharge summary</option>
              <option value="Critical">Critical</option>
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white outline-none focus:border-slate-400"
            >
              <option value="all">Payment: All</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>

            {onOpenTab && (
              <button
                type="button"
                onClick={() => onOpenTab('admissions')}
                className="text-xs font-bold text-lime-700 hover:text-lime-800 px-2.5 py-1.5 transition"
              >
                View All →
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/70 text-left text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                <th className="px-6 py-3">Name</th>
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-6 py-3 text-right">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-xs text-slate-400">
                    No matching appointments found.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${row.avatarBg}`}
                        >
                          {row.initials}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900 text-sm">{row.name}</p>
                          <p className="text-[11px] text-slate-400">{row.dept}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-600">{row.doctor}</td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold ${STATUS_BADGE[row.status]}`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{row.date}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{row.time}</td>
                    <td className="px-6 py-3.5 text-right">
                      {row.payment === 'Paid' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                          <span className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center text-[10px]">
                            ✓
                          </span>
                          Paid
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                          <span className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[10px]">
                            ◷
                          </span>
                          Pending
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
