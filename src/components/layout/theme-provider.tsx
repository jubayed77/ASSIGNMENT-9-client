"use client"

import * as React from "react"
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

export type Theme = "light" | "dark" | "system"

interface ThemeContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
  forcedTheme?: Theme | undefined
  resolvedTheme: "light" | "dark"
  themes: Theme[]
  systemTheme: "light" | "dark" | undefined
}

const ThemeContext = React.createContext<ThemeContextType>({
  theme: "light",
  setTheme: () => {},
  resolvedTheme: "light",
  themes: ["light", "dark"],
  systemTheme: undefined,
})

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light"
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

function applyTheme(theme: string, attribute: string) {
  const d = document.documentElement
  if (attribute === "class") {
    d.classList.remove("light", "dark")
    d.classList.add(theme)
  } else if (attribute.startsWith("data-")) {
    d.setAttribute(attribute, theme)
  }
  if (theme === "light" || theme === "dark") {
    d.style.colorScheme = theme
  }
}

interface ThemeProviderProps {
  children: ReactNode
  attribute?: string
  defaultTheme?: Theme
  enableSystem?: boolean
  [key: string]: unknown
}

export function ThemeProvider({
  children,
  attribute = "class",
  defaultTheme = "light",
  enableSystem = true,
}: ThemeProviderProps) {
  // Read the saved theme from localStorage once (no <script> tag — React 19
  // does not allow <script> in JSX, so we apply the theme via useEffect).
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === "undefined") return defaultTheme
    try {
      return ((localStorage.getItem("theme") as Theme) ?? defaultTheme)
    } catch {
      return defaultTheme
    }
  })

  const [systemTheme, setSystemTheme] = useState<"light" | "dark" | undefined>(
    () => {
      if (typeof window === "undefined") return undefined
      return enableSystem ? getSystemTheme() : undefined
    }
  )

  // Resolved theme computed during render (no setState in effects).
  const resolvedTheme = useMemo(() => {
    if (theme === "system" && enableSystem) {
      return systemTheme ?? getSystemTheme()
    }
    return theme === "system" ? defaultTheme : theme
  }, [theme, enableSystem, systemTheme, defaultTheme]) as "light" | "dark"

  // Apply resolved theme to the DOM (DOM-only, no setState).
  useEffect(() => {
    applyTheme(resolvedTheme, attribute)
  }, [resolvedTheme, attribute])

  // Listen to system preference changes.
  const handleSystemChange = useCallback(() => setSystemTheme(getSystemTheme()), [
    setSystemTheme,
  ])

  useEffect(() => {
    if (!enableSystem || typeof window === "undefined") return undefined
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    media.addEventListener("change", handleSystemChange)
    return () => media.removeEventListener("change", handleSystemChange)
  }, [enableSystem, handleSystemChange])

  const setTheme = useCallback(
    (nextTheme: Theme) => {
      try {
        localStorage.setItem("theme", nextTheme)
      } catch {}
      setThemeState(nextTheme)
    },
    []
  )

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      forcedTheme: undefined,
      resolvedTheme,
      themes: enableSystem
        ? (["light", "dark", "system"] as Theme[])
        : (["light", "dark"] as Theme[]),
      systemTheme,
    }),
    [theme, setTheme, resolvedTheme, systemTheme, enableSystem]
  )

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextType {
  return useContext(ThemeContext)
}
