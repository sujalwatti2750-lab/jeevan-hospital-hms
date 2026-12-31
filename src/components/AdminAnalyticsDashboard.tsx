'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  UserCheckIcon,
  CalendarIcon,
  ActivityIcon,
  StethoscopeIcon,
} from '@/components/icons/MedicalIcons'
import { useHmsState } from '@/lib/hms-store'

type Period = 'day' | 'week' | 'month'

interface AdminAnalyticsDashboardProps {
  onOpenTab?: (tabId: string) => void
}

interface AppointmentRow {
  id: string
  initials: string
  avatarBg: string
  name: string
  dept: string
  doctor: string
  status: 'Waiting' | 'With Doctor' | 'Completed' | 'Cancelled'
  date: string
  time: string
  payment: 'Paid' | 'Pending' | 'Cancelled'
}

const STATUS_BADGE: Record<AppointmentRow['status'], string> = {
  Waiting: 'bg-sky-50 text-sky-700 border border-sky-200/70',
  'With Doctor': 'bg-amber-50 text-amber-700 border border-amber-200/70',
  Completed: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
  Cancelled: 'bg-slate-100 text-slate-500 border border-slate-200',
}

const DONUT_COLORS = ['#f97316', '#84cc16', '#38bdf8', '#8b5cf6', '#14b8a6']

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
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [paymentFilter, setPaymentFilter] = useState<string>('all')
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date())
  }, [])

  const filteredByPeriod = useMemo(() => {
    if (!now) {
      return {
        appointments: hms.appointments,
        invoices: hms.invoices,
      }
    }
    const todayStr = now.toISOString().slice(0, 10)
    const start = new Date(now)
    if (period === 'week') start.setDate(now.getDate() - 6)
    if (period === 'month') start.setDate(1)

    const matchDate = (dateStr: string) => {
      if (!dateStr) return true
      if (period === 'day') return dateStr === todayStr
      const d = new Date(dateStr)
      return !Number.isNaN(d.getTime()) && d >= start
    }

    return {
      appointments: hms.appointments.filter((a) => matchDate(a.date)),
      invoices: hms.invoices.filter((i) => matchDate(i.date)),
    }
  }, [hms.appointments, hms.invoices, period, now])

  const paidRev = filteredByPeriod.invoices
    .filter((i) => i.status === 'paid')
    .reduce((s, i) => s + i.amount, 0)
  const activeQueueCount = filteredByPeriod.appointments.filter(
    (a) => a.status !== 'completed' && a.status !== 'no_show' && a.status !== 'cancelled',
  ).length
  const completedCount = filteredByPeriod.appointments.filter((a) => a.status === 'completed').length
  const pendingCallbacksCount = hms.callbacks.filter((c) => c.status === 'pending').length

  const donutSegments = useMemo(() => {
    const counts = new Map<string, number>()
    for (const a of hms.appointments) {
      if (a.status === 'cancelled') continue
      counts.set(a.dept, (counts.get(a.dept) ?? 0) + 1)
    }
    const total = Array.from(counts.values()).reduce((s, n) => s + n, 0)
    if (total === 0) return []
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([label, count], i) => ({
        label,
        count,
        pct: Math.round((count / total) * 100),
        color: DONUT_COLORS[i % DONUT_COLORS.length],
      }))
  }, [hms.appointments])

  const liveRows: AppointmentRow[] = useMemo(
    () =>
      hms.appointments
        .slice()
        .reverse()
        .map((a) => ({
          id: a.id,
          initials: a.name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((w) => w[0]?.toUpperCase() ?? '')
            .join(''),
          avatarBg:
            a.status === 'with_doctor'
              ? 'bg-teal-100 text-teal-800'
              : a.status === 'completed'
                ? 'bg-emerald-100 text-emerald-800'
                : a.status === 'cancelled'
                  ? 'bg-slate-100 text-slate-500'
                  : 'bg-sky-100 text-sky-800',
          name: a.name,
          dept: `${a.dept} · Token #${a.token}`,
          doctor: a.doctor,
          status:
            a.status === 'completed'
              ? 'Completed'
              : a.status === 'with_doctor'
                ? 'With Doctor'
                : a.status === 'cancelled' || a.status === 'no_show'
                  ? 'Cancelled'
                  : 'Waiting',
          date: a.date,
          time: a.time,
          payment:
            a.status === 'cancelled'
              ? 'Cancelled'
              : a.payment === 'paid' || a.payment === 'online'
                ? 'Paid'
                : 'Pending',
        })),
    [hms.appointments],
  )

  const filteredRows = liveRows.filter((r) => {
    const matchStatus = statusFilter === 'all' || r.status === statusFilter
    const matchPay = paymentFilter === 'all' || r.payment === paymentFilter
    return matchStatus && matchPay
  })

  const liveInsights = useMemo(() => {
    const list: Array<{ lead: string; body: string }> = []
    if (activeQueueCount > 0) {
      list.push({
        lead: 'Active OPD queue:',
        body: `${activeQueueCount} patient${activeQueueCount === 1 ? '' : 's'} currently queued or with a doctor.`,
      })
    } else {
      list.push({
        lead: 'OPD queue clear:',
        body: 'No active patients waiting right now. New bookings will appear here immediately.',
      })
    }
    const criticalIpd = hms.admissions.filter((a) => a.status === 'critical').length
    list.push(
      criticalIpd > 0
        ? {
            lead: 'In-patient alert:',
            body: `${criticalIpd} critical patient${criticalIpd === 1 ? '' : 's'} currently admitted in IPD.`,
          }
        : {
            lead: 'In-patient status:',
            body: `${hms.admissions.filter((a) => a.status !== 'discharged').length} active IPD admission(s) recorded.`,
          },
    )
    const pendingFormF = hms.labOrders.filter((o) => o.requiresFormF && !o.formFVerified).length
    list.push(
      pendingFormF > 0
        ? {
            lead: 'PC-PNDT Form F pending:',
            body: `${pendingFormF} sonography order(s) awaiting Form F verification in the Lab Portal.`,
          }
        : {
            lead: 'Diagnostics compliance:',
            body: 'No pending PC-PNDT Form F verifications in the queue.',
          },
    )
    return list
  }, [activeQueueCount, hms.admissions, hms.labOrders])

  const radius = 44
  const circumference = 2 * Math.PI * radius
  let cumulativePct = 0

  return (
    <div className="space-y-6">
      {/* 1. DARK EMERALD HERO KPI BANNER */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0c1410] via-[#122015] to-[#1f3b19] p-6 sm:p-7 text-white shadow-xl">
        <div
          className="pointer-events-none absolute -top-24 right-10 h-64 w-64 rounded-full opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, #84cc16 0%, transparent 70%)' }}
        />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Live Operations Dashboard</h2>
            <p className="text-xs sm:text-sm text-white/65 mt-1">
              Real-time metrics across patients, OPD tokens, lab, pharmacy, and billing.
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
                  period === p.id ? 'bg-[#84cc16] text-slate-950 shadow-sm' : 'text-white/75 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">
          {[
            {
              label: 'Registered Patients',
              value: String(hms.patients.length),
              sub: `${pendingCallbacksCount} callback(s) pending`,
              icon: <UserCheckIcon size={16} className="text-lime-300" />,
            },
            {
              label: 'Active OPD Queue',
              value: String(activeQueueCount),
              sub: `${completedCount} completed`,
              icon: <CalendarIcon size={16} className="text-violet-300" />,
            },
            {
              label: 'Collected Revenue',
              value: `₹${paidRev.toLocaleString('en-IN')}`,
              sub: `${filteredByPeriod.invoices.filter((i) => i.status === 'pending').length} bill(s) pending`,
              icon: <ActivityIcon size={16} className="text-sky-300" />,
            },
            {
              label: 'Lab & Pharmacy',
              value: String(hms.labOrders.length + hms.prescriptions.length),
              sub: `${hms.labOrders.length} lab · ${hms.prescriptions.length} Rx`,
              icon: <StethoscopeIcon size={16} className="text-orange-300" />,
            },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-2xl bg-white/[0.06] border border-white/[0.11] backdrop-blur-md p-4 flex flex-col justify-between min-h-[120px] hover:bg-white/[0.09] transition"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
                  {card.icon}
                </span>
                <span className="text-xs font-medium text-white/85">{card.label}</span>
              </div>
              <div className="mt-4">
                <span className="text-2xl sm:text-3xl font-bold tracking-tight text-white">{card.value}</span>
                <p className="text-[11px] text-white/60 mt-1">{card.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. DEPARTMENT BREAKDOWN + LIVE OPERATIONAL INSIGHTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 mb-5">Department Breakdown</h3>
          {donutSegments.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              No appointments booked yet. Department distribution will appear automatically as tokens are booked.
            </p>
          ) : (
            <div className="flex items-center justify-between gap-4">
              <div className="relative w-36 h-36 shrink-0">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  <circle cx="60" cy="60" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="16" />
                  {donutSegments.map((seg) => {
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
                  <span className="text-xl font-bold text-slate-900">
                    {hms.appointments.filter((a) => a.status !== 'cancelled').length}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">Active Visits</span>
                </div>
              </div>

              <div className="space-y-3 flex-1 min-w-0">
                {donutSegments.map((seg) => (
                  <div key={seg.label}>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <span className="w-2 h-2 rounded-xs shrink-0" style={{ backgroundColor: seg.color }} />
                      <span className="truncate">{seg.label}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 pl-3.5">
                      {seg.pct}% <span className="text-xs font-normal text-slate-400">({seg.count})</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Live Operations Insights</h3>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </span>
          </div>

          <div className="space-y-4">
            {liveInsights.map((insight, idx) => (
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

      {/* 3. RECENT OPERATIONS & APPOINTMENTS TABLE */}
      <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Appointments &amp; Operations</h3>
            <p className="text-xs text-slate-400 mt-0.5">Live patient visits, statuses, and billing</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white outline-none focus:border-slate-400"
            >
              <option value="all">Status: All</option>
              <option value="Waiting">Waiting</option>
              <option value="With Doctor">With Doctor</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white outline-none focus:border-slate-400"
            >
              <option value="all">Payment: All</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            {onOpenTab && (
              <button
                type="button"
                onClick={() => onOpenTab('admissions')}
                className="text-xs font-bold text-lime-700 hover:text-lime-800 px-2.5 py-1.5 transition"
              >
                IPD Admissions →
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
                  <td colSpan={6} className="px-6 py-10 text-center text-xs text-slate-400">
                    No appointments recorded yet. Bookings from the homepage, Patient Portal, or Reception will appear here.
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
                          ✓ Paid
                        </span>
                      ) : row.payment === 'Cancelled' ? (
                        <span className="text-xs font-medium text-slate-400 line-through">Cancelled</span>
                      ) : (
                        <span className="text-xs font-medium text-amber-600">◷ Pending</span>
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
