'use client'

const steps = [
  { n: '01', title: 'Pick a Doctor', desc: 'Choose your specialist and a time that works for you.' },
  { n: '02', title: 'Instant Token', desc: 'Get a confirmed OPD token the moment you book.' },
  { n: '03', title: 'Walk In', desc: 'See your name on the live queue — no re-registration.' },
  { n: '04', title: 'Care & Report', desc: 'Consultation, diagnostics and reports in one visit.' },
]

export default function BookSteps() {
  return (
    <section className="relative py-16 lg:py-20 overflow-hidden">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-teal-300/20 blur-3xl" />
        <div className="absolute bottom-10 right-10 w-72 h-72 rounded-full bg-sky-300/20 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-teal-600 font-black text-xs uppercase tracking-widest">Simple & Fast</span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
            Book Your Visit in 4 Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((s, i) => (
            <div
              key={s.n}
              className="glass-card relative rounded-3xl p-6 group hover:-translate-y-1 transition-all duration-300"
            >
              <span className="text-5xl font-black text-gradient opacity-90">{s.n}</span>
              <h3 className="text-lg font-black text-slate-900 mt-3">{s.title}</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{s.desc}</p>
              {i < steps.length - 1 && (
                <span className="hidden lg:block absolute top-1/2 -right-5 w-5 -translate-y-1/2 text-2xl text-teal-400/60">→</span>
              )}
            </div>
          ))}
        </div>

        <div className="text-center mt-10">
          <a
            href="#appointment-booking"
            className="btn-gradient inline-flex items-center gap-2 text-white font-black text-sm px-8 py-4 rounded-full shadow-xl shadow-teal-500/30 transition active:scale-95"
          >
            Start Booking Now
          </a>
        </div>
      </div>
    </section>
  )
}
