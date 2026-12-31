'use client'
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { ImageIcon } from '@/components/icons/MedicalIcons'

interface GalleryImage {
  url: string
  caption: string
  uploadedBy: string
  uploadedAt: string
}

export default function GallerySection() {
  const [images, setImages] = useState<GalleryImage[]>([])
  const [mounted, setMounted] = useState(false)

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem('jeevan_gallery')
    if (saved) {
      try {
        setImages(JSON.parse(saved))
      } catch {}
    }
  }, [])

  if (!mounted) return null
  if (images.length === 0) return null

  const displayImages = images.slice(-8).reverse()

  return (
    <section className="py-16 px-4 md:px-8 lg:px-16 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 flex items-center gap-3">
              <ImageIcon size={28} className="text-teal-600" />
              Hospital Gallery
            </h2>
            <p className="text-slate-600 mt-1 text-lg max-w-2xl">
              A glimpse into our facilities, events, and patient care moments.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {displayImages.map((img, idx) => (
            <div
              key={idx}
              className="relative aspect-square rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-lg transition-shadow duration-300 group"
            >
              <Image
                src={img.url}
                alt={img.caption || 'Hospital gallery image'}
                fill
                unoptimized
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {img.caption && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                  <p className="text-white text-sm font-medium w-full">{img.caption}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}