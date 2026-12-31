'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { RefreshCwIcon } from '@/components/icons/MedicalIcons'
import { createBrowserClient } from '@supabase/ssr'
import { useHmsState } from '@/lib/hms-store'

interface QueueRow {
  tokenNumber: number
  departmentName: string
  doctorName: string
  status: string
  queuePosition: number
}

const POLL_INTERVAL_MS = 15000

const DEMO_SEED: QueueRow[] = [
  { tokenNumber: 3, departmentName: 'Cardiology', doctorName: 'Dr. Suman Nag', status: 'in_consultation', queuePosition: 1 },
  { tokenNumber: 5, departmentName: 'Diabetes', doctorName: 'Dr. O.P. Nag', status: 'checked_in', queuePosition: 2 },
  { tokenNumber: 7, departmentName: 'Cardiology', doctorName: 'Dr. Suman Nag', status: 'checked_in', queuePosition: 3 },
  { tokenNumber: 9, departmentName: 'Asthma', doctorName: 'Dr. O.P. Nag', status: 'booked', queuePosition: 4 },
  { tokenNumber: 11, departmentName: 'Orthopedics', doctorName: 'Dr. O.P. Nag', status: 'booked', queuePosition: 5 },
]

interface LiveRow {
  token_number: number
  status: string
  department: { name_en: string } | null
  doctor: { name: string } | null
}

export default function QueueBoard() {
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )

  const hms = useHmsState()
  const [rows, setRows] = useState<QueueRow[]>(() => (configured ? [] : DEMO_SEED))
  const [source, setSource] = useState<'supabase' | 'demo'>(configured ? 'supabase' : 'demo')
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const fetchQueue = useCallback(async () => {
    if (!configured) return

    try {
      const client = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
      const today = new Date().toISOString().split('T')[0]
      const { data, error } = await client
        .from('appointments')
        .select('token_number,status,department(name_en),doctor(name)')
        .eq('date', today)
        .in('status', ['booked', 'checked_in', 'in_consultation'])
        .order('token_number', { ascending: true })

      if (!error && data) {
        const live = data as unknown as LiveRow[]
        setRows(
          live.map((d, i) => ({
            tokenNumber: d.token_number,
            departmentName: d.department?.name_en ?? 'General OPD',
            doctorName: d.doctor?.name ?? 'On-Duty Doctor',
            status: d.status,
            queuePosition: i + 1,
          }))
        )
        setSource('supabase')
        setUpdatedAt(new Date())
        return
      }
      // Tables missing or RPC not applied yet — fall back to demo display
      setRows(DEMO_SEED)
      setSource('demo')
    } catch {
      setRows(DEMO_SEED)
      setSource('demo')
    }
    setUpdatedAt(new Date())
  }, [configured])

  useEffect(() => {
    if (configured) {
      const client = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
      const channel = client
        .channel('tv-queue-channel')
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'appointments' },
          () => {
            void fetchQueue()
          }
        )
        .subscribe()
      const initialTimer = setTimeout(() => {
        void fetchQueue()
      }, 0)
      pollRef.current = setInterval(() => {
        void fetchQueue()
      }, POLL_INTERVAL_MS)

      return () => {
        clearTimeout(initialTimer)
        void client.removeChannel(channel)
        if (pollRef.current) clearInterval(pollRef.current)
      }
    }

    // Local ecosystem sync: reflect real bookings & Reception/Doctor queue statuses live
    const mapped: QueueRow[] = hms.appointments
      .filter((a) => a.status !== 'completed' && a.status !== 'no_show')
      .sort((a, b) => {
        const rank = (s: string) => (s === 'with_doctor' ? 0 : s === 'checked_in' ? 1 : 2)
        return rank(a.status) - rank(b.status) || a.token - b.token
      })
      .map((a, idx) => ({
        tokenNumber: a.token,
        departmentName: a.dept,
        doctorName: a.doctor,
        status: a.status === 'with_doctor' ? 'in_consultation' : a.status === 'checked_in' ? 'checked_in' : 'booked',
        queuePosition: idx + 1,
      }))
    setRows(mapped.length > 0 ? mapped : DEMO_SEED)
    setUpdatedAt(new Date())
  }, [fetchQueue, configured, hms.appointments])

  const activeRows = useMemo(() => rows.filter((r) => r.status !== 'completed'), [rows])
  const current = activeRows[0]

  const STATUS_STYLES: Record<string, string> = {
    in_consultation: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
    checked_in: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    booked: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
  }

  const STATUS_LABEL: Record<string, string> = {
    in_consultation: 'WITH DOCTOR',
    checked_in: 'CHECKED IN',
    booked: 'WAITING',
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Header strip */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center text-white font-black text-lg">
            JH
          </div>
          <div>
            <p className="text-white font-bold text-lg leading-tight">Jeevan Hospital</p>
            <p className="text-slate-400 text-xs">Waiting Room Board · Bazar Para, Kondagaon</p>
          </div>
        </div>
        <div className="text-right">
          {source === 'demo' && (
            <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded px-2 py-1">
              DEMO MODE
            </span>
          )}
          {updatedAt && (
            <p className="text-slate-500 text-xs mt-1">
              Updated {updatedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
        </div>
      </div>

      {/* Now Serving */}
      {current && (
        <div className="px-6 py-8 text-center border-b border-slate-800">
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-2">
            Now Serving
          </p>
          <div
            className={`inline-block px-8 py-4 rounded-2xl border-2 text-center ${
              current.status === 'in_consultation'
                ? 'bg-teal-500/10 border-teal-500 text-teal-300'
                : 'bg-blue-500/10 border-blue-500 text-blue-300'
            }`}
          >
            <p className="text-6xl sm:text-7xl font-black">{current.tokenNumber}</p>
            <p className="text-lg font-semibold mt-1">
              {STATUS_LABEL[current.status] ?? current.status}
            </p>
          </div>
        </div>
      )}

      {/* Queue list (zero PII — token, department, doctor, status only) */}
      <div className="flex-1 px-6 py-6">
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4">
          Upcoming Queue
        </p>
        <div className="space-y-3 max-w-3xl mx-auto w-full">
          {activeRows.slice(1, 8).map((row) => (
            <div
              key={row.tokenNumber}
              className={`flex items-center justify-between px-5 py-3 rounded-xl border ${
                STATUS_STYLES[row.status] ?? 'bg-slate-800/50 border-slate-700'
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="text-3xl font-black w-14">{row.tokenNumber}</span>
                <div>
                  <p className="font-bold text-sm">{row.doctorName}</p>
                  <p className="text-xs opacity-80">{row.departmentName}</p>
                </div>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider">
                {STATUS_LABEL[row.status] ?? row.status}
              </span>
            </div>
          ))}
          {activeRows.length <= 1 && (
            <p className="text-center text-slate-500 text-sm py-8">
              No more patients in the queue. Thank you.
            </p>
          )}
        </div>
      </div>

      <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
        <button onClick={() => void fetchQueue()} className="text-teal-500 hover:text-teal-400 font-medium">
          <RefreshCwIcon size={20} className="mr-1 text-teal-400" /> Refresh
        </button>
        <p>For your safety, patient names and phone numbers are never displayed on this board.</p>
      </div>
    </div>
  )
}
