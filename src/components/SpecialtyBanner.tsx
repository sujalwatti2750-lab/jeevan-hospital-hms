'use client'

const chips = ['Asthma', 'Blood Pressure', 'Diabetes', 'Heart Care', 'Kidney Care', 'Epilepsy', 'Stroke', 'Skin Care', 'Back & Joint Pain', 'Migraine', 'Gynaecology']

export default function SpecialtyBanner() {
  return (
    <div className="hidden md:block bg-slate-50/80 backdrop-blur border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="text-[10px] font-black uppercase tracking-widest text-teal-700 shrink-0">We treat</span>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {chips.map((c) => (
            <span
              key={c}
              className="text-[11px] font-bold text-slate-600 bg-white border border-slate-200 px-3 py-1 rounded-full whitespace-nowrap shadow-sm"
            >
              {c}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
