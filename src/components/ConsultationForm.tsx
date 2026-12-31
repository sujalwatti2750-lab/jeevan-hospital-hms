'use client'

import { useEffect, useState, useTransition } from 'react'
import { bookAppointment } from '@/app/actions/booking'
import { addAppointmentToStore } from '@/lib/hms-store'
import { useTranslation } from '@/lib/i18n'

const departments = [
  { code: 'ASTHMA', en: 'Asthma Care', hi: 'श्वॉस व दमा रोग का ईलाज' },
  { code: 'HYPERTENSION', en: 'Hypertension / BP', hi: 'ब्लड प्रेशर का ईलाज' },
  { code: 'DIABETES', en: 'Diabetes Care', hi: 'मधुमेह (शुगर) का ईलाज' },
  { code: 'HEART', en: 'Heart Attack & Cardiac Care', hi: 'हार्ट अटैक का ईलाज' },
  { code: 'NEPHRO', en: 'Nephrology (Kidney)', hi: 'किडनी का ईलाज' },
  { code: 'EPILEPSY', en: 'Epilepsy / Neurology', hi: 'मिर्गी का ईलाज' },
  { code: 'STROKE', en: 'Stroke Care', hi: 'लकवा का ईलाज' },
  { code: 'DERM', en: 'Dermatology (Skin)', hi: 'चर्म रोग का ईलाज' },
  { code: 'ORTHO', en: 'Back & Joint Pain', hi: 'कमर दर्द व जोड़ों का दर्द' },
  { code: 'GASTRO', en: 'Gastroenterology (GI)', hi: 'उदर रोग का ईलाज' },
  { code: 'MIGRAINE', en: 'Migraine / Headache', hi: 'माइग्रेन (सिर दर्द)' },
  { code: 'URINARY', en: 'Urinary Care', hi: 'पेशाब में जलन का ईलाज' },
  { code: 'OBGYN', en: 'Obstetrics & Gynaecology', hi: 'स्त्री रोग विशेषज्ञ' },
]

const doctors = [
  { value: 'Dr. O.P. Nag', en: 'Dr. O.P. Nag (MD Medicine)', hi: 'डॉ. ओ.पी. नाग (एम.डी. मेडिसिन)' },
  { value: 'Dr. Suman Nag', en: 'Dr. Suman Nag (Gynaecologist)', hi: 'डॉ. सुमन नाग (स्त्री रोग विशेषज्ञ)' },
]

export default function ConsultationForm() {
  const { language } = useTranslation()
  const isHi = language === 'hi'
  const [isPending, startTransition] = useTransition()
  const [token, setToken] = useState<number | null>(null)
  const [localOnly, setLocalOnly] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [today, setToday] = useState('')

  useEffect(() => {
    setToday(new Date().toISOString().split('T')[0])
  }, [])

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setToken(null)

    const data = new FormData(e.currentTarget)
    const deptCode = String(data.get('departmentCode') || '')
    const deptLabel = departments.find((d) => d.code === deptCode)?.en || deptCode || 'General OPD'
    const doctorName = String(data.get('doctorName') || 'Dr. O.P. Nag')
    const patientName = String(data.get('patientName') || 'Patient')
    const patientPhone = String(data.get('patientPhone') || '')
    const patientAge = Number(data.get('patientAge') || 30)
    const patientGender = String(data.get('patientGender') || 'Male')
    const date = String(data.get('date') || today)
    const reason = String(data.get('reason') || '')

    startTransition(async () => {
      const res = await bookAppointment(data)
      if (res.ok) {
        const saved = addAppointmentToStore({
          name: patientName,
          age: patientAge,
          gender: patientGender,
          phone: patientPhone,
          dept: deptLabel,
          doctor: doctorName || 'Dr. O.P. Nag',
          date,
          reason,
        })
        setToken(saved.token)
        setLocalOnly(res.appointmentId.startsWith('demo-'))
      } else {
        setError(res.error)
      }
    })
  }

  if (token !== null) {
    return (
      <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-500/40 rounded-2xl p-6 text-center">
        <div className="mx-auto w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center mb-3">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" className="w-7 h-7">
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 className="text-lg font-black text-slate-900 dark:text-white">
          {isHi ? 'अपॉइंटमेंट अनुरोध दर्ज हुआ' : 'Appointment Requested'}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          {isHi ? 'आपका ओपीडी टोकन है ' : 'Your OPD Token is '}
          <span className="font-black text-blue-600 dark:text-blue-400 text-xl">#{token}</span>
          {localOnly && (
            <span className="text-xs text-slate-400 block mt-1">
              {isHi
                ? '(लाइव कतार में सहेजा गया — कृपया रिसेप्शन पर पुष्टि करें)'
                : '(Saved to live queue — please confirm at reception)'}
            </span>
          )}
        </p>
        <div className="flex flex-col items-center gap-3 mt-6">
          <a href="/queue" className="text-xs font-black text-blue-600 dark:text-blue-400 hover:underline">
            {isHi ? 'लाइव कतार देखें →' : 'View Live Queue →'}
          </a>
          <button
            onClick={() => setToken(null)}
            className="text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 uppercase tracking-widest transition cursor-pointer"
          >
            {isHi ? 'नया अपॉइंटमेंट बुक करें' : 'Request New Appointment'}
          </button>
        </div>
      </div>
    )
  }

  const inputBase =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm bg-slate-50 dark:bg-slate-800/80 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400'
  const labelBase = 'block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={labelBase}>
          <span className="text-blue-600 dark:text-blue-400">{isHi ? 'चुनें' : 'Select'}</span>{' '}
          {isHi ? 'विभाग / ईलाज' : 'Department'}
        </label>
        <select name="departmentCode" required className={inputBase} defaultValue="">
          <option value="" disabled>
            {isHi ? 'विभाग चुनें' : 'Select Department'}
          </option>
          {departments.map((d) => (
            <option key={d.code} value={d.code}>
              {isHi ? d.hi : d.en}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelBase}>{isHi ? 'डॉक्टर' : 'Doctor'}</label>
          <select name="doctorName" required className={inputBase}>
            <option value="">{isHi ? 'कोई भी उपलब्ध डॉक्टर' : 'Any Available'}</option>
            {doctors.map((d) => (
              <option key={d.value} value={d.value}>
                {isHi ? d.hi : d.en}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelBase}>{isHi ? 'पसंदीदा तारीख' : 'Preferred Date'}</label>
          <input type="date" name="date" required min={today} defaultValue={today} className={inputBase} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelBase}>{isHi ? 'मरीज़ का नाम' : 'Patient Name'}</label>
          <input
            type="text"
            name="patientName"
            required
            minLength={2}
            placeholder={isHi ? 'पूरा नाम' : 'Full Name'}
            className={inputBase}
          />
        </div>
        <div>
          <label className={labelBase}>{isHi ? 'मोबाइल नंबर' : 'Mobile Number'}</label>
          <input
            type="tel"
            name="patientPhone"
            required
            pattern="[6-9]\d{9}"
            title={isHi ? '10 अंकों का भारतीय मोबाइल नंबर' : '10-digit Indian mobile number'}
            placeholder={isHi ? '10 अंकों का नंबर' : '10-digit number'}
            className={inputBase}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelBase}>{isHi ? 'उम्र' : 'Age'}</label>
          <input
            type="number"
            name="patientAge"
            required
            min={0}
            max={150}
            placeholder={isHi ? 'वर्ष' : 'Years'}
            className={inputBase}
          />
        </div>
        <div>
          <label className={labelBase}>{isHi ? 'लिंग' : 'Gender'}</label>
          <select name="patientGender" required className={inputBase} defaultValue="">
            <option value="" disabled>
              {isHi ? 'चुनें' : 'Select'}
            </option>
            <option value="male">{isHi ? 'पुरुष' : 'Male'}</option>
            <option value="female">{isHi ? 'महिला' : 'Female'}</option>
            <option value="other">{isHi ? 'अन्य' : 'Other'}</option>
            <option value="not_specified">{isHi ? 'बताना नहीं चाहते' : 'Prefer not to say'}</option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelBase}>
          {isHi ? 'आने का कारण' : 'Reason for Visit'}{' '}
          <span className="normal-case text-slate-400/70">({isHi ? 'वैकल्पिक' : 'optional'})</span>
        </label>
        <input
          type="text"
          name="reason"
          maxLength={500}
          placeholder={isHi ? 'संक्षिप्त विवरण' : 'Brief description'}
          className={inputBase}
        />
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/40 text-red-600 dark:text-red-300 rounded-xl p-3 text-xs font-bold">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="btn-gradient w-full disabled:opacity-40 text-white font-bold text-sm py-3.5 rounded-full transition-all shadow-lg shadow-blue-500/25 active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
      >
        {isPending
          ? isHi
            ? 'प्रक्रिया जारी है…'
            : 'Processing…'
          : isHi
          ? 'अपॉइंटमेंट कन्फर्म करें'
          : 'CONFIRM APPOINTMENT'}
      </button>
      <p className="text-[10px] text-slate-400 text-center font-medium">
        {isHi
          ? 'आपको अपनी विज़िट के लिए एक यूनिक ओपीडी टोकन नंबर प्राप्त होगा।'
          : 'You will receive a unique OPD token number for your visit.'}
      </p>
    </form>
  )
}
