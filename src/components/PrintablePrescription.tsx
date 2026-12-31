'use client'

import { useEffect } from 'react'

export interface PrintableRxItem {
  id: string
  name: string
  dosage: string
  frequency: string
  duration: string
  instructions: string
}

export interface PrintablePrescriptionData {
  patientName: string
  age: string | number
  sex: string
  date: string
  address?: string
  weight?: string
  pulse?: string
  bp?: string
  spo2?: string
  temp?: string
  cns?: string
  cvs?: string
  rs?: string
  pa?: string
  advice?: string
  chiefComplaint?: string
  diagnosis?: string
  clinicalNotes?: string
  followUpDate?: string
  rxList: PrintableRxItem[]
  labOrders?: string[]
  doctor: {
    name: string
    stampName: string
    stampSpecialty: string
    regNo: string
  }
}

interface PrintablePrescriptionProps {
  data: PrintablePrescriptionData
  onClose: () => void
  autoPrint?: boolean
}

function CaduceusWatermark() {
  return (
    <svg
      viewBox="0 0 240 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-52 h-60 select-none pointer-events-none opacity-[0.18]"
      aria-hidden="true"
    >
      {/* Central staff */}
      <line x1="120" y1="30" x2="120" y2="255" stroke="#c86b52" strokeWidth="6" strokeLinecap="round" />
      <circle cx="120" cy="24" r="9" fill="#c86b52" />
      {/* Left wing */}
      <path
        d="M112 62 C85 45, 45 48, 18 65 C38 72, 58 75, 76 74 C52 82, 36 90, 26 102 C50 100, 74 96, 94 88 C74 100, 62 110, 56 122 C78 115, 96 105, 112 92 Z"
        fill="#c86b52"
      />
      {/* Right wing */}
      <path
        d="M128 62 C155 45, 195 48, 222 65 C202 72, 182 75, 164 74 C188 82, 204 90, 214 102 C190 100, 166 96, 146 88 C166 100, 178 110, 184 122 C162 115, 144 105, 128 92 Z"
        fill="#c86b52"
      />
      {/* Serpents intertwined */}
      <path
        d="M102 68 C78 88, 152 108, 146 134 C140 160, 88 156, 98 184 C108 208, 138 204, 128 228"
        stroke="#c86b52"
        strokeWidth="5.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M138 68 C162 88, 88 108, 94 134 C100 160, 152 156, 142 184 C132 208, 102 204, 112 228"
        stroke="#c86b52"
        strokeWidth="5.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

export default function PrintablePrescription({ data, onClose, autoPrint = false }: PrintablePrescriptionProps) {
  useEffect(() => {
    if (!autoPrint) return
    const timer = window.setTimeout(() => {
      window.print()
    }, 350)
    return () => window.clearTimeout(timer)
  }, [autoPrint])

  const shortSex = (sex: string) => {
    if (!sex) return ''
    const s = sex.trim().toLowerCase()
    if (s.startsWith('m')) return 'M'
    if (s.startsWith('f')) return 'F'
    return sex
  }

  return (
    <div className="rx-print-overlay fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs overflow-y-auto flex flex-col items-center p-4 sm:p-6">
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          body * {
            visibility: hidden !important;
          }
          .rx-print-overlay,
          .rx-print-sheet,
          .rx-print-sheet * {
            visibility: visible !important;
          }
          .rx-print-overlay {
            position: static !important;
            inset: auto !important;
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
            display: block !important;
          }
          .rx-no-print {
            display: none !important;
          }
          .rx-print-sheet {
            width: 210mm !important;
            min-height: 297mm !important;
            max-width: none !important;
            margin: 0 !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            border: none !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* Toolbar (hidden when printing) */}
      <div className="rx-no-print w-full max-w-[210mm] mb-4 flex items-center justify-between gap-3 bg-white rounded-2xl px-4 py-3 shadow-lg border border-slate-200">
        <div>
          <p className="text-sm font-bold text-slate-900">Jeevan Hospital Prescription Preview</p>
          <p className="text-xs text-slate-500">
            Official A4 letterhead format · {data.patientName} ({data.date})
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="bg-[#1e3a6d] hover:bg-[#162d54] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer"
          >
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-4 py-2.5 rounded-xl transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>

      {/* Exact A4 Prescription Sheet */}
      <article
        className="rx-print-sheet relative w-full max-w-[210mm] min-h-[297mm] bg-white text-[#1e293b] shadow-2xl overflow-hidden flex flex-col"
        style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
      >
        {/* TOP HEADER */}
        <header className="relative pt-3 pb-3 px-6 sm:px-8 border-b-[2px] border-[#335384]">
          {/* Top navy accent bar */}
          <div className="absolute top-0 left-0 right-0 h-2.5 bg-gradient-to-r from-[#28487a] via-[#4a6ea5] to-[#28487a]" />
          {/* Top-right decorative diamonds matching official pad */}
          <div className="pointer-events-none absolute top-0 right-0 w-24 h-24 overflow-hidden">
            <div className="absolute -top-6 right-5 w-12 h-12 bg-[#c76449] rotate-45 shadow-sm" />
            <div className="absolute top-7 -right-6 w-12 h-12 bg-[#28487a] rotate-45" />
            <div className="absolute top-11 right-4 w-8 h-8 bg-[#b8563c] rotate-45 border-2 border-white" />
          </div>

          <div className="relative z-10 flex items-start justify-between gap-4 pt-3 pr-10">
            {/* Hospital Name Left */}
            <div className="pt-2">
              <h1
                className="text-[40px] sm:text-[46px] font-black leading-none tracking-tight text-[#2b4c7e]"
                style={{
                  textShadow: '1px 1px 0 rgba(199,100,73,0.45)',
                  fontFamily: '"Noto Sans Devanagari", "Nirmala UI", sans-serif',
                }}
              >
                जीवन हॉस्पिटल
              </h1>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-[12px] font-semibold text-[#1f3b63] tracking-wide whitespace-nowrap">
                  Health is Wealth
                </span>
                <span className="h-[1.5px] bg-[#c76449] flex-1 min-w-[70px]" />
              </div>
            </div>

            {/* Verified Doctors Stack Right */}
            <div className="text-right leading-tight shrink-0">
              <div>
                <p className="text-[18px] font-extrabold text-[#1f2937] tracking-tight">Dr. O.P. NAG</p>
                <p className="text-[9.5px] font-semibold text-[#334155]">
                  MBBS (Pt. JNM Medical College Raipur)
                </p>
                <p className="text-[9.5px] font-semibold text-[#334155]">
                  MD Medicine (SMS Medical Jaipur Rajasthan)
                </p>
                <p className="text-[9.5px] font-extrabold text-[#b8563c]">Reg.No: CGMC 5284/2014</p>
              </div>
              <div className="mt-2">
                <p className="text-[18px] font-extrabold text-[#1f2937] tracking-tight">Dr. Suman Nag</p>
                <p className="text-[9.5px] font-semibold text-[#334155]">
                  MBBS (Pt. JNM Medical College Raipur)
                </p>
                <p className="text-[9.5px] font-semibold text-[#334155]">M.S. (Gynaecologist)</p>
                <p className="text-[9.5px] font-extrabold text-[#b8563c]">Reg.No: CGMC 7455/2017</p>
              </div>
            </div>
          </div>
        </header>

        {/* PATIENT INFO STRIP */}
        <section className="px-6 sm:px-8 pt-4 pb-2 space-y-2.5 text-[13px]">
          <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
            <div className="flex items-end gap-1.5 flex-1 min-w-[200px]">
              <span className="font-bold text-[#1e293b] shrink-0">Name:</span>
              <span className="flex-1 border-b border-slate-500 px-1.5 pb-0.5 font-semibold text-[#0f172a] min-h-[20px]">
                {data.patientName}
              </span>
            </div>
            <div className="flex items-end gap-1.5 w-[76px]">
              <span className="font-bold text-[#1e293b] shrink-0">Age:</span>
              <span className="flex-1 border-b border-slate-500 px-1 pb-0.5 font-semibold text-center text-[#0f172a] min-h-[20px]">
                {data.age ? `${data.age}y` : ''}
              </span>
            </div>
            <div className="flex items-end gap-1.5 w-[68px]">
              <span className="font-bold text-[#1e293b] shrink-0">Sex:</span>
              <span className="flex-1 border-b border-slate-500 px-1 pb-0.5 font-semibold text-center text-[#0f172a] min-h-[20px]">
                {shortSex(data.sex)}
              </span>
            </div>
            <div className="flex items-end gap-1.5 w-[135px]">
              <span className="font-bold text-[#1e293b] shrink-0">Date:</span>
              <span className="flex-1 border-b border-slate-500 px-1 pb-0.5 font-semibold text-center text-[#0f172a] min-h-[20px]">
                {data.date}
              </span>
            </div>
          </div>

          <div className="flex items-end gap-1.5">
            <span className="font-bold text-[#1e293b] shrink-0">Address.:</span>
            <span className="flex-1 border-b border-slate-500 px-2 pb-0.5 font-medium text-[#0f172a] min-h-[20px]">
              {data.address || ''}
            </span>
          </div>
        </section>

        {/* MAIN TWO-COLUMN BODY */}
        <section className="flex-1 px-6 sm:px-8 pt-4 pb-6 grid grid-cols-[150px_1fr] gap-5 relative">
          {/* Left Vitals / Examination Column */}
          <aside className="space-y-4 text-[12.5px] font-semibold text-[#1e293b] pr-2">
            <div>
              <span className="text-slate-800">Weight</span>
              {data.weight && <span className="ml-2 font-bold text-[#0f172a]">— {data.weight}</span>}
            </div>
            <div>
              <span className="text-slate-800">Pulse</span>
              {data.pulse && <span className="ml-2 font-bold text-[#0f172a]">— {data.pulse}</span>}
            </div>
            <div>
              <span className="text-slate-800">BP</span>
              {data.bp && <span className="ml-2 font-bold text-[#0f172a]">— {data.bp}</span>}
            </div>
            <div>
              <span className="text-slate-800">SPO2</span>
              {data.spo2 && <span className="ml-2 font-bold text-[#0f172a]">— {data.spo2}</span>}
            </div>
            <div>
              <span className="text-slate-800">Temp.</span>
              {data.temp && <span className="ml-2 font-bold text-[#0f172a]">— {data.temp}</span>}
            </div>
            <div className="pt-2">
              <span className="text-slate-800">CNS</span>
              {data.cns && <span className="ml-2 font-bold text-[#0f172a]">— {data.cns}</span>}
            </div>
            <div>
              <span className="text-slate-800">CVS</span>
              {data.cvs && <span className="ml-2 font-bold text-[#0f172a]">— {data.cvs}</span>}
            </div>
            <div>
              <span className="text-slate-800">R/S</span>
              {data.rs && <span className="ml-2 font-bold text-[#0f172a]">— {data.rs}</span>}
            </div>
            <div>
              <span className="text-slate-800">PA</span>
              {data.pa && <span className="ml-2 font-bold text-[#0f172a]">— {data.pa}</span>}
            </div>
            <div className="pt-3">
              <p className="font-bold text-slate-900 uppercase tracking-wide text-[12px]">ADVICE:</p>
              {(data.advice || data.clinicalNotes) && (
                <p className="mt-1 text-[11.5px] font-normal text-slate-700 whitespace-pre-line leading-snug">
                  {[data.advice, data.clinicalNotes].filter(Boolean).join('\n')}
                </p>
              )}
              {data.followUpDate && (
                <p className="mt-2 text-[11px] font-bold text-[#2b4c7e]">
                  Follow-up: {data.followUpDate}
                </p>
              )}
            </div>
          </aside>

          {/* Right Rx Area */}
          <div className="relative flex flex-col justify-between pl-2">
            {/* Watermark centered behind Rx */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <CaduceusWatermark />
            </div>

            <div className="relative z-10">
              {/* C/O / Diagnosis */}
              <div className="mb-5">
                <p className="text-center text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  C/O
                </p>
                <div className="border-b border-slate-500 pb-1 min-h-[24px] text-center text-[14px] font-semibold text-[#0f172a]">
                  {[data.chiefComplaint, data.diagnosis].filter(Boolean).join(' — ')}
                </div>
              </div>

              {/* Rx Header */}
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-[22px] font-serif font-bold italic text-[#1e293b]">Rx</span>
              </div>

              {/* Prescribed Medicines */}
              <ol className="space-y-3.5 text-[14px] text-[#0f172a]">
                {data.rxList.map((item, idx) => (
                  <li key={item.id} className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full border border-slate-500 text-[11.5px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="leading-snug">
                      <p className="font-bold text-[14.5px]">
                        {item.name}
                        {item.dosage ? <span className="font-semibold ml-1.5">{item.dosage}</span> : null}
                      </p>
                      <p className="text-[12px] text-slate-700 mt-0.5">
                        {item.frequency} · {item.duration}
                        {item.instructions ? ` (${item.instructions})` : ''}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              {/* Ordered Diagnostic Tests / Investigations */}
              {data.labOrders && data.labOrders.length > 0 && (
                <div className="mt-6 pt-3 border-t border-slate-300/80">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#2b4c7e] mb-1.5">
                    Investigations / Diagnostic Tests Advised:
                  </p>
                  <ul className="list-disc pl-5 space-y-0.5 text-[12.5px] font-semibold text-[#0f172a]">
                    {data.labOrders.map((test) => (
                      <li key={test}>{test}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Doctor Stamp / Signature Block (bottom-right) */}
            <div className="relative z-10 flex justify-end pt-10 pr-2">
              <div className="text-center text-[#335384]/85 border-t border-slate-300 pt-2 min-w-[200px]">
                <p className="text-[11px] font-black tracking-wide uppercase">{data.doctor.stampName}</p>
                <p className="text-[10px] font-bold uppercase tracking-wider">{data.doctor.stampSpecialty}</p>
                <p className="text-[10px] font-bold">REG NO. {data.doctor.regNo}</p>
                <p className="text-[10px] font-bold">KONDAGAON (C.G)</p>
              </div>
            </div>
          </div>
        </section>

        {/* OFFICIAL FOOTER */}
        <footer className="relative mt-auto pt-3">
          {/* Bottom-left decorative corner diamonds */}
          <div className="pointer-events-none absolute bottom-0 left-0 w-24 h-24 overflow-hidden">
            <div className="absolute -bottom-5 left-2 w-12 h-12 bg-[#28487a] rotate-45" />
            <div className="absolute bottom-6 -left-5 w-10 h-10 bg-[#4a6ea5] rotate-45" />
            <div className="absolute -bottom-2 -left-1 w-9 h-9 bg-[#c76449] rotate-45 border-2 border-white" />
          </div>

          <div className="relative z-10 px-8 sm:px-14 pb-3">
            <ul className="space-y-1 text-[10px] font-semibold text-[#1e293b] list-disc pl-4 leading-snug">
              <li>
                Children should eat a healthy diet that includes fruits, vegetables, whole grains, low-fat dairy, and protein
              </li>
              <li>
                Children should get enough sleep, including naps, Children ages 5-13 should get 9-11 hours of sleep per night, while children ages 14-17 should get 8-10 hours.
              </li>
              <li>
                Children should limit sedentary Screen time to 2 hours per day. excluding educational activities.
              </li>
            </ul>
          </div>

          {/* Contact Bar */}
          <div className="relative z-10 bg-gradient-to-r from-[#d4e0f0] via-[#eef2f8] to-[#f7e7e2] border-t border-[#c76449]/40 px-6 py-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[11px] font-extrabold text-[#1e293b]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-[#b8563c] text-white flex items-center justify-center text-[9px]">
                ●
              </span>
              Main Road Kondagaon, Near Raipur Naka
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-[#b8563c] text-white flex items-center justify-center text-[9px]">
                ☎
              </span>
              9509643085
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-[#b8563c] text-white flex items-center justify-center text-[9px]">
                ✉
              </span>
              omprakashnag05@gmail.com
            </span>
          </div>
          <div className="h-3 bg-gradient-to-r from-[#28487a] via-[#4a6ea5] to-[#28487a]" />
        </footer>
      </article>
    </div>
  )
}
