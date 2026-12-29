'use client'
import { useTranslation } from '@/lib/i18n'

export default function PCPNDTBanner() {
  const { language, t } = useTranslation()

  return (
    <div className="bg-red-700 text-white py-3 px-4 text-center">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-center gap-2 md:gap-4">
        <span className="font-bold text-sm md:text-base border-2 border-white px-2 py-0.5 rounded">
          PC & PNDT ACT
        </span>
        <p className="text-sm md:text-base font-medium">
          {language === 'en' ? t('pcPndt.law') : t('pcPndt.lawHi')}
        </p>
      </div>
    </div>
  )
}
