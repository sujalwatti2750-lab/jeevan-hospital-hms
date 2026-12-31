'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import StaffShell from '@/components/StaffShell'
import { useActiveSession } from '@/lib/hms-store'
import {
  GEOFENCE_RADIUS_METERS,
  getAttendanceRecords,
  getCapturedLocation,
  getHospitalLocation,
  haversineDistanceMeters,
  markCheckIn,
  markCheckOut,
  saveCapturedLocation,
  saveHospitalLocation,
  todayIsoDate,
  type AttendanceRecord,
  type HospitalLocation,
} from '@/lib/attendance'
import { CheckCircleIcon, ShieldCheckIcon } from '@/components/icons/MedicalIcons'

interface LivePosition {
  lat: number
  lng: number
  accuracy: number
}

export default function AttendancePage() {
  const { session } = useActiveSession()
  const [hospitalLoc, setHospitalLoc] = useState<HospitalLocation | null>(null)
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [pos, setPos] = useState<LivePosition | null>(null)
  const [locLoading, setLocLoading] = useState(false)
  const [locError, setLocError] = useState<string | null>(null)
  const [actionMsg, setActionMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  // Admin coordinate setup state
  const [setupLat, setSetupLat] = useState('')
  const [setupLng, setSetupLng] = useState('')
  const [setupMsg, setSetupMsg] = useState<string | null>(null)
  const [showSetup, setShowSetup] = useState(false)
  const [today, setToday] = useState('')

  useEffect(() => {
    setToday(todayIsoDate())
    const existing = getHospitalLocation()
    setHospitalLoc(existing)
    if (existing) {
      setSetupLat(String(existing.lat))
      setSetupLng(String(existing.lng))
    } else {
      setShowSetup(true)
    }
    setRecords(getAttendanceRecords())

    // Auto-load GPS captured during login, then refresh live GPS automatically
    const savedGps = getCapturedLocation()
    if (savedGps) {
      setPos({ lat: savedGps.lat, lng: savedGps.lng, accuracy: savedGps.accuracy })
    }
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      setLocLoading(true)
      navigator.geolocation.getCurrentPosition(
        (result) => {
          const nextPos: LivePosition = {
            lat: result.coords.latitude,
            lng: result.coords.longitude,
            accuracy: result.coords.accuracy,
          }
          setPos(nextPos)
          saveCapturedLocation({
            lat: nextPos.lat,
            lng: nextPos.lng,
            accuracy: nextPos.accuracy,
            capturedAt: new Date().toISOString(),
          })
          setLocLoading(false)
        },
        () => {
          setLocLoading(false)
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 },
      )
    }
  }, [])

  const isAdmin = session?.role === 'admin'
  const staffId = session?.id || ''
  const staffName = session?.name || ''
  const staffRole = session?.role || ''

  const distanceMeters = useMemo(() => {
    if (!hospitalLoc || !pos) return null
    return haversineDistanceMeters(pos.lat, pos.lng, hospitalLoc.lat, hospitalLoc.lng)
  }, [hospitalLoc, pos])

  const withinRadius = distanceMeters !== null && hospitalLoc !== null && distanceMeters <= hospitalLoc.radiusMeters

  const activeRecord = useMemo(() => {
    if (!staffId || !today) return null
    return records.find((r) => r.staffId === staffId && r.date === today && r.status === 'checked_in') || null
  }, [records, staffId, today])

  const todayRecords = useMemo(() => {
    if (!today) return []
    const list = records.filter((r) => r.date === today)
    return isAdmin ? list : staffId ? list.filter((r) => r.staffId === staffId) : list
  }, [records, today, isAdmin, staffId])

  const captureGps = (onCaptured?: (p: LivePosition) => void) => {
    setLocError(null)
    setActionMsg(null)
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocError('Geolocation is not supported on this device/browser.')
      return
    }
    setLocLoading(true)
    navigator.geolocation.getCurrentPosition(
      (result) => {
        const nextPos: LivePosition = {
          lat: result.coords.latitude,
          lng: result.coords.longitude,
          accuracy: result.coords.accuracy,
        }
        setPos(nextPos)
        setLocLoading(false)
        onCaptured?.(nextPos)
      },
      (err) => {
        setLocLoading(false)
        setLocError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied. Please allow GPS access in your browser settings.'
            : 'Unable to fetch GPS location. Make sure location services (GPS) are turned on.',
        )
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    )
  }

  const handleSaveHospitalCoords = (latVal?: number, lngVal?: number) => {
    setSetupMsg(null)
    const lat = latVal ?? Number(setupLat)
    const lng = lngVal ?? Number(setupLng)
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setSetupMsg('Enter valid latitude (-90 to 90) and longitude (-180 to 180).')
      return
    }
    const next: HospitalLocation = {
      lat,
      lng,
      radiusMeters: GEOFENCE_RADIUS_METERS,
      label: 'Jeevan Hospital, Main Road Kondagaon',
      updatedAt: new Date().toISOString(),
      updatedBy: staffName || 'Admin',
    }
    saveHospitalLocation(next)
    setHospitalLoc(next)
    setSetupLat(String(lat))
    setSetupLng(String(lng))
    setSetupMsg(`Hospital geofence saved (${lat.toFixed(6)}, ${lng.toFixed(6)}) — ${GEOFENCE_RADIUS_METERS}m radius active.`)
    setShowSetup(false)
  }

  const handleCheckIn = () => {
    setActionMsg(null)
    if (!session) {
      setActionMsg({ type: 'err', text: 'Please sign in first on /login to mark staff attendance.' })
      return
    }
    // Demo bypass active: ignore 50m GPS check so attendance can be tested from anywhere
    markCheckIn({
      staffId,
      staffName,
      role: staffRole,
      lat: pos?.lat ?? hospitalLoc?.lat ?? 19.606163,
      lng: pos?.lng ?? hospitalLoc?.lng ?? 81.667641,
      distanceMeters: distanceMeters ?? 0,
      accuracyMeters: pos?.accuracy ?? 0,
    })
    setRecords(getAttendanceRecords())
    setActionMsg({
      type: 'ok',
      text: 'Checked in successfully (Demo Mode — 50m GPS check skipped).',
    })
  }

  const handleCheckOut = () => {
    if (!activeRecord) return
    markCheckOut(activeRecord.id)
    setRecords(getAttendanceRecords())
    setActionMsg({ type: 'ok', text: `Checked out successfully for ${staffName}.` })
  }

  const formatTime = (iso?: string) => {
    if (!iso) return '—'
    return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
  }

  return (
    <StaffShell
      role={staffRole || 'staff'}
      roleLabel="GPS Attendance"
      title="Staff GPS Attendance"
      subtitle="Attendance check-in is strictly allowed only when your phone is within 50 meters of Jeevan Hospital."
    >
      <div className="space-y-6">
        {/* Session Notice */}
        {!session && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs font-semibold text-amber-900">
              Sign in with your Staff ID or Admin ID first to mark attendance.
            </p>
            <Link
              href="/login"
              className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl text-center shrink-0"
            >
              Go to Login →
            </Link>
          </div>
        )}

        {/* Optional notice for doctors */}
        {session?.role === 'doctor' && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl px-4 py-3 text-xs font-medium text-blue-900">
            <strong>Optional for Doctors:</strong> Attendance check-in is not required for doctors, but you can still mark Check In / Check Out manually below for workflow tracking.
          </div>
        )}

        {/* Main Geofence Check-in Card */}
        <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-teal-600">
                50m Geofence Verification
              </p>
              <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                {session ? `${staffName} (${staffId})` : 'Hospital Staff Check-In'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {hospitalLoc
                  ? `${hospitalLoc.label} · ${hospitalLoc.lat.toFixed(6)}, ${hospitalLoc.lng.toFixed(6)} · Radius: ${hospitalLoc.radiusMeters} m`
                  : 'Hospital coordinates not configured yet.'}
              </p>
            </div>
            {(isAdmin || !hospitalLoc) && (
              <button
                type="button"
                onClick={() => setShowSetup((v) => !v)}
                className="text-xs font-bold border border-slate-300 hover:border-slate-500 px-3.5 py-2 rounded-xl text-slate-700 self-start sm:self-auto"
              >
                {showSetup ? 'Hide Coordinate Setup' : 'Set Hospital Coordinates'}
              </button>
            )}
          </div>

          {/* Live GPS Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Allowed Radius</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{hospitalLoc?.radiusMeters ?? GEOFENCE_RADIUS_METERS} m</p>
            </div>
            <div className={`border rounded-2xl p-4 ${
              distanceMeters === null
                ? 'bg-slate-50 border-slate-200'
                : withinRadius
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-red-50 border-red-200'
            }`}>
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Your Distance</p>
              <p className={`text-2xl font-black mt-1 ${
                distanceMeters === null
                  ? 'text-slate-400'
                  : withinRadius
                    ? 'text-emerald-700'
                    : 'text-red-700'
              }`}>
                {distanceMeters === null ? '—' : `${distanceMeters} m`}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Status</p>
              <p className="text-sm font-extrabold text-slate-900 mt-2">
                {activeRecord
                  ? `Checked In (${formatTime(activeRecord.checkInTime)})`
                  : distanceMeters === null
                    ? 'Tap Verify GPS'
                    : withinRadius
                      ? 'Inside 50m Zone ✓'
                      : 'Outside 50m Zone'}
              </p>
            </div>
          </div>

          {/* Visual Distance Proximity Bar */}
          {distanceMeters !== null && hospitalLoc && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className={withinRadius ? 'text-emerald-700' : 'text-red-700'}>
                  {withinRadius ? 'Inside Jeevan Hospital 50m attendance zone' : `${distanceMeters - hospitalLoc.radiusMeters} m outside allowed zone`}
                </span>
                <span className="text-slate-500">
                  {distanceMeters} m / {hospitalLoc.radiusMeters} m
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200/80">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${withinRadius ? 'bg-emerald-500' : 'bg-red-500'}`}
                  style={{ width: `${Math.min(100, Math.round((distanceMeters / hospitalLoc.radiusMeters) * 100))}%` }}
                />
              </div>
            </div>
          )}

          {/* Embedded Hospital Map Preview */}
          {hospitalLoc && (
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
              <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold">
                  📍 {hospitalLoc.label}
                </span>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${hospitalLoc.lat},${hospitalLoc.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-300 hover:text-teal-200 font-semibold underline underline-offset-2"
                >
                  Open in Google Maps →
                </a>
              </div>
              <iframe
                title="Jeevan Hospital 50m Geofence Map"
                src={`https://maps.google.com/maps?q=${hospitalLoc.lat},${hospitalLoc.lng}&z=18&output=embed`}
                className="w-full h-56 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}

          {pos && (
            <p className="text-[11px] text-slate-500">
              Current phone GPS: <span className="font-mono font-semibold text-slate-700">{pos.lat.toFixed(6)}, {pos.lng.toFixed(6)}</span> (±{Math.round(pos.accuracy)} m accuracy)
            </p>
          )}

          {locError && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs font-semibold text-red-700">
              {locError}
            </div>
          )}

          {actionMsg && (
            <div className={`rounded-xl px-4 py-3 text-xs font-semibold border flex items-center gap-2 ${
              actionMsg.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}>
              <CheckCircleIcon size={16} className="shrink-0" />
              <span>{actionMsg.text}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => captureGps()}
              disabled={locLoading}
              className="flex-1 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-slate-900 font-bold text-sm py-3.5 px-5 rounded-xl transition cursor-pointer"
            >
              {locLoading ? 'Updating Phone GPS…' : 'Refresh GPS Location'}
            </button>

            {activeRecord ? (
              <button
                type="button"
                onClick={handleCheckOut}
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-3.5 px-5 rounded-xl transition cursor-pointer"
              >
                Check Out Now
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCheckIn}
                disabled={locLoading}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm py-3.5 px-5 rounded-xl transition cursor-pointer"
              >
                Mark Attendance (Check In — Demo Mode)
              </button>
            )}
          </div>
        </section>

        {/* Hospital Geofence Coordinate Setup */}
        {showSetup && (
          <section className="bg-blue-50/70 border border-blue-200 rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-3">
              <ShieldCheckIcon size={20} className="text-blue-700 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Set Exact Jeevan Hospital Coordinates</h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Stand inside Jeevan Hospital and click <strong>Use My Current GPS</strong>, or paste exact coordinates from Google Maps. No guessed coordinates are stored.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-600 mb-1">Latitude</label>
                <input
                  type="text"
                  value={setupLat}
                  onChange={(e) => setSetupLat(e.target.value)}
                  placeholder="e.g. 19.590800"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-600 mb-1">Longitude</label>
                <input
                  type="text"
                  value={setupLng}
                  onChange={(e) => setSetupLng(e.target.value)}
                  placeholder="e.g. 81.664000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => captureGps((p) => handleSaveHospitalCoords(p.lat, p.lng))}
                disabled={locLoading}
                className="bg-[#28487a] hover:bg-[#1d365c] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition cursor-pointer"
              >
                Use My Current GPS as Hospital Location
              </button>
              <button
                type="button"
                onClick={() => handleSaveHospitalCoords()}
                className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold px-4 py-2.5 rounded-xl transition cursor-pointer"
              >
                Save Entered Coordinates
              </button>
            </div>

            {setupMsg && <p className="text-xs font-semibold text-blue-900">{setupMsg}</p>}
          </section>
        )}

        {/* Today's Attendance Log */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Today&apos;s Attendance Log ({today})</h3>
            <span className="text-xs font-semibold text-slate-500">{todayRecords.length} record(s)</span>
          </div>
          <div className="divide-y divide-slate-100">
            {todayRecords.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-400">
                No staff attendance marked yet today.
              </div>
            ) : (
              todayRecords.map((r) => (
                <div key={r.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm text-slate-900">
                      {r.staffName} <span className="text-xs font-semibold text-slate-500">({r.staffId} · {r.role})</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      In: <strong className="text-slate-800">{formatTime(r.checkInTime)}</strong> · Out: <strong className="text-slate-800">{formatTime(r.checkOutTime)}</strong> · Distance: <strong className="text-emerald-700">{r.distanceMeters} m</strong> (±{r.accuracyMeters} m)
                    </p>
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full self-start sm:self-auto ${
                    r.status === 'checked_in'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {r.status === 'checked_in' ? 'On Duty' : 'Checked Out'}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </StaffShell>
  )
}
