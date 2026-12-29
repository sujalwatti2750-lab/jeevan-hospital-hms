'use client'

import { createContext, useContext, useSyncExternalStore, ReactNode } from 'react'
import { en } from '../../messages/en'
import { hi } from '../../messages/hi'

export type Language = 'en' | 'hi'

export type Translations = typeof en

export const translations = { en, hi }

interface I18nContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

export function useTranslation() {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useTranslation must be used within I18nProvider')
  }
  return context
}

function getNestedValue(obj: Record<string, unknown>, key: string): string {
  const keys = key.split('.')
  let result: unknown = obj
  for (const k of keys) {
    if (result === undefined || result === null) return key
    result = (result as Record<string, unknown>)[k]
  }
  return typeof result === 'string' ? result : key
}

// External language store backed by localStorage so the persisted choice
// survives reloads without a mount-time effect.
const STORAGE_KEY = 'language'
const listeners = new Set<() => void>()

function subscribeLanguage(onChange: () => void) {
  listeners.add(onChange)
  window.addEventListener('storage', onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onChange)
  }
}

function readLanguage(): Language {
  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (saved === 'en' || saved === 'hi') return saved
  return navigator.language.split('-')[0] === 'hi' ? 'hi' : 'en'
}

function saveLanguage(lang: Language) {
  window.localStorage.setItem(STORAGE_KEY, lang)
  listeners.forEach((notify) => notify())
}

const serverLanguage: Language = 'en'

export function I18nProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(subscribeLanguage, readLanguage, () => serverLanguage)

  const t = (key: string) => {
    const currentTranslations = translations[language]
    return getNestedValue(currentTranslations as Record<string, unknown>, key)
  }

  return (
    <I18nContext.Provider value={{ language, setLanguage: saveLanguage, t }}>
      {children}
    </I18nContext.Provider>
  )
}
