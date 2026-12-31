'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useActiveSession } from '@/lib/hms-store'
import { getAttendanceRecords, todayIsoDate } from '@/lib/attendance'
import { ShieldCheckIcon } from '@/components/icons/MedicalIcons'

interface StaffProfileBannerProps {
  fallbackName: string
  fallbackId: string
  fallbackRole: string
  department: string
  meshClass?: 'card-mesh-cobalt' | 'card-mesh-coral'
  primaryHref?: string
  primaryLabel?: string
}

export default function StaffProfileBanner({
  fallbackName,
  fallbackId,
  fallbackRole,
  department,
  meshClass = 'card-mesh-cobalt',
  primaryHref = '/attendance',
  primaryLabel = 'Mark Attendance →',
}: StaffProfileBannerProps) {
  const { session } = useActiveSession()
  const [checkedInTime, setCheckedInTime] = useState<string | null>(null)

  const staffName = session?.name || fallbackName
  const staffId = session?.id || fallbackId
  const roleLabel = session?.meta || fallbackRole

  const initials = staffName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')

  useEffect(() => {
    const today = todayIsoDate()
    const active = getAttendanceRecords().find(
      (r) => r.staffId === staffId && r.date === today && r.status === 'checked_in',
    )
    if (active) {
      setCheckedInTime(
        new Date(active.checkInTime).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
      )
    } else {
      setCheckedInTime(null)
    }
  }, [staffId])

  return (
    <section className={`${meshClass} rounded-3xl p-5 sm:p-7 text-white shadow-lg border border-white/15`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center font-black text-2xl sm:text-3xl tracking-tight shrink-0 shadow-md">
            {initials || 'JH'}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/20 backdrop-blur-md border border-white/25 px-2.5 py-0.5 rounded-full">
                <ShieldCheckIcon size={12} /> {staffId}
              </span>
              <span className="text-[11px] font-semibold bg-black/15 border border-white/15 px-2.5 py-0.5 rounded-full">
                {roleLabel}
              </span>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                  checkedInTime
                    ? 'bg-emerald-500/25 border-emerald-300/40 text-emerald-50'
                    : 'bg-white/10 border-white/20 text-white/90'
                }`}
              >
                {checkedInTime ? `On Duty · In ${checkedInTime}` : 'Not Checked In'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{staffName}</h2>
            <p className="text-sm text-white/90 font-medium mt-1">{department}</p>
            <p className="text-xs text-white/80 mt-1">
              Jeevan Hospital, Main Road Kondagaon · Helpline: 797450 3182 · 950964 3085
            </p>
          </div>
        </div>

        <div className="flex sm:flex-col items-stretch sm:items-end gap-2.5 shrink-0">
          <Link
            href={primaryHref}
            className="inline-flex items-center justify-center gap-2 bg-white text-slate-900 hover:bg-slate-100 font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition"
          >
            {primaryLabel}
          </Link>
          <Link
            href="/queue"
            className="inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 border border-white/25 text-white font-semibold text-xs px-4 py-2 rounded-xl transition"
          >
            Live Queue Board
          </Link>
        </div>
      </div>
    </section>
  )
}
