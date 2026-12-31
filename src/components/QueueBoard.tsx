'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { createBrowserClient } from '@supabase/ssr'
import { RefreshCwIcon, SunIcon, MoonIcon } from '@/components/icons/MedicalIcons'
import { useHmsState } from '@/lib/hms-store'
import { useTranslation } from '@/lib/i18n'
import { useTheme } from '@/components/ThemeProvider'

export type DoctorSlug = 'op-nag' | 'suman-nag'

interface DoctorMeta {
  slug: DoctorSlug
  nameEn: string
  nameHi: string
  matchKey: string
  deptEn: string
  deptHi: string
  degEn: string
  degHi: string
  href: string
  meshClass: string
  accentText: string
  badgeCls: string
}

const DOCTORS: Record<DoctorSlug, DoctorMeta> = {
  'op-nag': {
    slug: 'op-nag',
    nameEn: 'Dr. O.P. Nag',
    nameHi: 'डॉ. ओ.पी. नाग',
    matchKey: 'o.p.',
    deptEn: 'MD Medicine OPD',
    deptHi: 'एम.डी. मेडिसिन ओपीडी',
    degEn: 'MBBS (Raipur Medical College) · MD Medicine (SMS Jaipur)',
    degHi: 'एम.बी.बी.एस. (रायपुर मेडिकल कॉलेज) · एम.डी. मेडिसिन (एस.एम.एस. जयपुर)',
    href: '/queue/op-nag',
    meshClass: 'card-mesh-cobalt',
    accentText: 'text-blue-600 dark:text-blue-400',
    badgeCls: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
  },
  'suman-nag': {
    slug: 'suman-nag',
    nameEn: 'Dr. Suman Nag',
    nameHi: 'डॉ. सुमन नाग',
    matchKey: 'suman',
    deptEn: 'Gynaecology OPD',
    deptHi: 'स्त्री रोग विशेषज्ञ ओपीडी',
    degEn: 'MBBS (Pt. J.N.M., Raipur) · Gynaecologist',
    degHi: 'एम.बी.बी.एस. (पं. जे.एन.एम., रायपुर) · स्त्री रोग विशेषज्ञ',
    href: '/queue/suman-nag',
    meshClass: 'card-mesh-coral',
    accentText: 'text-rose-600 dark:text-rose-400',
    badgeCls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  },
}

interface QueueRow {
  tokenNumber: number
  departmentName: string
  doctorName: string
  status: 'in_consultation' | 'checked_in' | 'booked'
  queuePosition: number
}

interface LiveRow {
  token_number: number
  status: string
  department: { name_en: string } | null
  doctor: { name: string } | null
}

const POLL_INTERVAL_MS = 15000

function normalizeStatus(status: string): QueueRow['status'] {
  if (status === 'in_consultation' || status === 'with_doctor') return 'in_consultation'
  if (status === 'checked_in') return 'checked_in'
  return 'booked'
}

export default function QueueBoard({ doctorSlug }: { doctorSlug?: DoctorSlug }) {
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  )

  const hms = useHmsState()
  const { language, setLanguage } = useTranslation()
  const { theme, toggleTheme } = useTheme()
  const isHi = language === 'hi'

  const [rows, setRows] = useState<QueueRow[]>([])
  const [source, setSource] = useState<'supabase' | 'local'>(configured ? 'supabase' : 'local')
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const fetchQueue = useCallback(async () => {
    if (!configured) return
    try {
      const client = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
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
            status: normalizeStatus(d.status),
            queuePosition: i + 1,
          })),
        )
        setSource('supabase')
        setUpdatedAt(new Date())
        return
      }
      setRows([])
      setSource('local')
    } catch {
      setRows([])
      setSource('local')
    }
    setUpdatedAt(new Date())
  }, [configured])

  useEffect(() => {
    if (configured) {
      const client = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      )
      const channel = client
        .channel('tv-queue-channel')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, () => {
          void fetchQueue()
        })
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

    const mapped: QueueRow[] = hms.appointments
      .filter((a) => a.status !== 'completed' && a.status !== 'no_show' && a.status !== 'cancelled')
      .sort((a, b) => {
        const rank = (s: string) => (s === 'with_doctor' ? 0 : s === 'checked_in' ? 1 : 2)
        return rank(a.status) - rank(b.status) || a.token - b.token
      })
      .map((a, idx) => ({
        tokenNumber: a.token,
        departmentName: a.dept,
        doctorName: a.doctor,
        status: normalizeStatus(a.status),
        queuePosition: idx + 1,
      }))
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRows(mapped)
    setUpdatedAt(new Date())
  }, [fetchQueue, configured, hms.appointments])

  const byDoctor = useMemo(() => {
    const sortFn = (a: QueueRow, b: QueueRow) => {
      const rank = (s: QueueRow['status']) => (s === 'in_consultation' ? 0 : s === 'checked_in' ? 1 : 2)
      return rank(a.status) - rank(b.status) || a.tokenNumber - b.tokenNumber
    }
    return {
      'op-nag': rows.filter((r) => r.doctorName.toLowerCase().includes(DOCTORS['op-nag'].matchKey)).sort(sortFn),
      'suman-nag': rows
        .filter((r) => r.doctorName.toLowerCase().includes(DOCTORS['suman-nag'].matchKey))
        .sort(sortFn),
    }
  }, [rows])

  const statusLabel = (status: QueueRow['status']) => {
    if (status === 'in_consultation') return isHi ? 'डॉक्टर के पास' : 'WITH DOCTOR'
    if (status === 'checked_in') return isHi ? 'चेक-इन हो गया' : 'CHECKED IN'
    return isHi ? 'प्रतीक्षा में' : 'WAITING'
  }

  const statusChip = (status: QueueRow['status']) => {
    if (status === 'in_consultation')
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
    if (status === 'checked_in')
      return 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30'
    return 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300/70 dark:border-slate-700'
  }

  const visibleDoctors: DoctorMeta[] = doctorSlug
    ? [DOCTORS[doctorSlug]]
    : [DOCTORS['op-nag'], DOCTORS['suman-nag']]

  const singleMode = Boolean(doctorSlug)

  return (
    <div className="min-h-screen bg-[#F4F7FC] dark:bg-[#060b18] text-slate-900 dark:text-white flex flex-col transition-colors">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-white/90 dark:bg-[#080f23]/90 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-blue-600 text-white flex items-center justify-center font-black text-sm shrink-0"
              title={isHi ? 'होम पर लौटें' : 'Back to Home'}
            >
              {isHi ? 'जी' : 'JH'}
            </Link>
            <div className="min-w-0">
              <p className="font-extrabold text-base leading-tight truncate">
                {isHi ? 'जीवन हॉस्पिटल — लाइव ओपीडी कतार' : 'Jeevan Hospital — Live OPD Queue'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {isHi ? 'रायपुर नाका के पास, कोण्डागांव' : 'Near Raipur Naka, Kondagaon'} ·{' '}
                {source === 'supabase' ? (isHi ? 'लाइव क्लाउड' : 'LIVE CLOUD') : isHi ? 'लाइव सिंक' : 'LIVE SYNC'}
                {updatedAt &&
                  ` · ${isHi ? 'अपडेट:' : 'Updated'} ${updatedAt.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Switcher between Both Doctors / Dr. O.P. Nag / Dr. Suman Nag */}
            <nav className="inline-flex items-center bg-slate-100 dark:bg-slate-800/90 p-1 rounded-full border border-slate-200/80 dark:border-slate-700">
              <Link
                href="/queue"
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  !doctorSlug
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {isHi ? 'दोनों डॉक्टर' : 'Both'}
              </Link>
              <Link
                href="/queue/op-nag"
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  doctorSlug === 'op-nag'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400'
                }`}
              >
                {isHi ? 'डॉ. ओ.पी. नाग' : 'Dr. O.P. Nag'}
              </Link>
              <Link
                href="/queue/suman-nag"
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  doctorSlug === 'suman-nag'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400'
                }`}
              >
                {isHi ? 'डॉ. सुमन नाग' : 'Dr. Suman Nag'}
              </Link>
            </nav>

            <button
              onClick={toggleTheme}
              className="w-8 h-8 inline-flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-amber-300 border border-slate-200/80 dark:border-slate-700 cursor-pointer"
              aria-label={isHi ? 'थीम बदलें' : 'Toggle theme'}
            >
              {theme === 'dark' ? <SunIcon size={15} /> : <MoonIcon size={15} />}
            </button>

            <button
              onClick={() => setLanguage(isHi ? 'en' : 'hi')}
              className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 cursor-pointer"
            >
              {isHi ? 'EN' : 'हिंदी'}
            </button>

            <Link
              href="/"
              className="px-3 py-1 text-[11px] font-bold rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition"
            >
              {isHi ? '← होम' : '← Home'}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Queue Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className={`grid gap-6 ${singleMode ? 'grid-cols-1 max-w-3xl mx-auto' : 'grid-cols-1 lg:grid-cols-2'}`}>
          {visibleDoctors.map((doc) => {
            const list = byDoctor[doc.slug]
            const current = list[0]
            const upcoming = list.slice(1, singleMode ? 12 : 8)

            return (
              <section
                key={doc.slug}
                className="bg-white dark:bg-[#0d152a] rounded-[2rem] border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-blue-900/5 dark:shadow-black/40 overflow-hidden flex flex-col"
              >
                {/* Doctor Banner Header */}
                <div className={`${doc.meshClass} text-white p-6 sm:p-7`}>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 bg-white/20 border border-white/25 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                        {isHi ? doc.deptHi : doc.deptEn}
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2">
                        {isHi ? doc.nameHi : doc.nameEn}
                      </h2>
                      <p className="text-xs text-white/85 mt-1">{isHi ? doc.degHi : doc.degEn}</p>
                    </div>

                    {!singleMode && (
                      <Link
                        href={doc.href}
                        className="shrink-0 bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/30 text-white text-[11px] font-bold px-3.5 py-2 rounded-full transition"
                      >
                        {isHi ? 'अलग पेज खोलें →' : 'Full Screen →'}
                      </Link>
                    )}
                  </div>

                  {/* Now Serving Box */}
                  <div className="mt-6 rounded-2xl bg-black/25 backdrop-blur-md border border-white/25 p-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/80">
                        {isHi ? 'वर्तमान में देखा जा रहा है' : 'Now Serving'}
                      </p>
                      <p className="text-xs text-white/80 mt-1">
                        {current
                          ? statusLabel(current.status)
                          : isHi
                          ? 'अभी कोई सक्रिय टोकन नहीं'
                          : 'No active token right now'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`font-black leading-none ${singleMode ? 'text-6xl sm:text-7xl' : 'text-5xl sm:text-6xl'}`}>
                        {current ? `#${current.tokenNumber}` : '—'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Upcoming Queue List */}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                      {isHi ? 'आगामी कतार' : 'Upcoming Tokens'}
                    </p>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${doc.badgeCls}`}>
                      {isHi ? `${list.length} प्रतीक्षारत` : `${list.length} active`}
                    </span>
                  </div>

                  {upcoming.length > 0 ? (
                    <div className="space-y-2.5">
                      {upcoming.map((row) => (
                        <div
                          key={`${doc.slug}-${row.tokenNumber}`}
                          className="flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-50 dark:bg-[#111c36] border border-slate-200/70 dark:border-slate-700/70"
                        >
                          <div className="flex items-center gap-4">
                            <span className={`text-2xl font-black w-14 ${doc.accentText}`}>
                              #{row.tokenNumber}
                            </span>
                            <div>
                              <p className="text-sm font-bold text-slate-900 dark:text-white">
                                {row.departmentName}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {isHi ? doc.nameHi : doc.nameEn}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${statusChip(
                              row.status,
                            )}`}
                          >
                            {statusLabel(row.status)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center py-10 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-900/30">
                      <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                        {current
                          ? isHi
                            ? 'कतार में और कोई मरीज़ नहीं है।'
                            : 'No more tokens waiting behind the current patient.'
                          : isHi
                          ? 'अभी कोई मरीज़ कतार में नहीं है।'
                          : 'Queue is currently empty.'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {isHi
                          ? 'नया अपॉइंटमेंट बुक होने पर टोकन यहाँ अपने आप दिखेंगे।'
                          : 'New tokens will appear here live as appointments are booked.'}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            )
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#080f23]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <button
            onClick={() => void fetchQueue()}
            className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
          >
            <RefreshCwIcon size={15} />
            {isHi ? 'रिफ्रेश करें' : 'Refresh'}
          </button>
          <p>
            {isHi
              ? 'गोपनीयता के लिए इस स्क्रीन पर मरीज़ों के नाम और मोबाइल नंबर नहीं दिखाए जाते।'
              : 'For patient privacy, names and phone numbers are never displayed on this board.'}
          </p>
        </div>
      </footer>
    </div>
  )
}
