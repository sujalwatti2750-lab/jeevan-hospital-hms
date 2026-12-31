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
  const [theme, setThemeState] = useState<Theme>('light')

  useEffect(() => {
    const saved = localStorage.getItem('theme') as Theme | null
    if (saved === 'light' || saved === 'dark') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setThemeState(saved)
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setThemeState('dark')
    }
  }, [])

  useEffect(() => {
    if (typeof document === 'undefined') return
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
      root.style.setProperty('--background', '#060b18')
      root.style.setProperty('--foreground', '#f1f5f9')
    } else {
      root.classList.remove('dark')
      root.style.setProperty('--background', '#ffffff')
      root.style.setProperty('--foreground', '#0f172a')
    }
  }, [theme])

  const value: ThemeContextValue = {
    theme,
    setTheme: (t: Theme) => {
      setThemeState(t)
      localStorage.setItem('theme', t)
    },
    toggleTheme: () => {
      setThemeState((prev) => {
        const next = prev === 'light' ? 'dark' : 'light'
        localStorage.setItem('theme', next)
        return next
      })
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
      className="fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-lg border border-slate-200 transition-colors hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
      aria-label="Toggle theme"
    >
      {theme === 'light' ? (
        <MoonIcon className="h-5 w-5 text-slate-700" />
      ) : (
        <SunIcon className="h-5 w-5 text-amber-300" />
      )}
    </button>
  )
}
