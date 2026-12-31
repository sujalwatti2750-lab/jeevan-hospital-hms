'use client'

import { useState, useEffect } from 'react'

const announcements = [
  {
    tag: 'NEW DOCTOR OPD',
    title: 'Dr. Suman Nag Available for Gynaecology & Women’s Health OPD',
    desc: 'Book your slot online or via reception for priority consultation.',
  },
  {
    tag: '24×7 EMERGENCY',
    title: 'Round-the-Clock Emergency Trauma & ICU Support Active',
    desc: 'Fully equipped ambulance service and trauma care team ready at Main Road Kondagaon, Near Raipur Naka.',
  },
  {
    tag: 'DIAGNOSTIC NOTICE',
    title: 'PC & PNDT Compliant Sonography & In-House Pathology Lab',
    desc: 'Mandatory Form F verification enforced for all prenatal imaging scans.',
  },
]

export default function AnnouncementTicker() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % announcements.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const current = announcements[index]

  return (
    <div className="bg-teal-700 text-white py-2.5 px-4 overflow-hidden shadow-inner">
      <div className="max-w-7xl mx-auto flex items-center justify-between text-xs sm:text-sm font-medium">
        <div className="flex items-center gap-3 overflow-hidden">
          <span className="bg-white/20 text-white px-2 py-0.5 rounded text-[10px] font-black tracking-wider shrink-0">
            {current.tag}
          </span>
          <span className="truncate">
            <strong>{current.title}</strong> — {current.desc}
          </span>
        </div>
        <div className="hidden md:flex items-center gap-2 shrink-0 pl-4">
          {announcements.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Slide ${i + 1}`}
              className={`w-2 h-2 rounded-full transition-all ${
                i === index ? 'bg-white w-5' : 'bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
