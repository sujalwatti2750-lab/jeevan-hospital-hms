'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { SunIcon, MoonIcon } from '@/components/icons/MedicalIcons'

type Theme = 'light' | 'dark'

interface ThemeProviderProps {
  children: ReactNode
}

interface ThemeContextValue {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    const saved = localStorage.getItem('theme') as Theme | null
    if (saved === 'light' || saved === 'dark') {
      setTheme(saved)
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark')
    }
  }, [])

  const applyTheme = (t: Theme) => {
    if (typeof document === 'undefined') return
    const root = document.documentElement
    if (t === 'dark') {
      root.classList.add('dark')
      root.style.setProperty('--background', '255 255 255')
      root.style.setProperty('--foreground', '21 21 21')
    } else {
      root.classList.remove('dark')
      root.style.setProperty('--background', '255 255 255')
      root.style.setProperty('--foreground', '21 21 21')
    }
  }

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const value: ThemeContextValue = {
    theme,
    setTheme: (t: Theme) => {
      setTheme(t)
      localStorage.setItem('theme', t)
    },
    toggleTheme: () => {
      const newTheme = theme === 'light' ? 'dark' : 'light'
      setTheme(newTheme)
      localStorage.setItem('theme', newTheme)
    },
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return ctx
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      onClick={toggleTheme}
      className="fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-lg transition-colors hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800"
      aria-label="Toggle theme"
    >
      {theme === 'light' ? (
        <MoonIcon className="h-5 w-5 text-slate-600" />
      ) : (
        <SunIcon className="h-5 w-5 text-slate-300" />
      )}
    </button>
  )
}