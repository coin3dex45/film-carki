'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { themes, type ThemeName, type Theme } from '@/core/config/themes'

interface ThemeContextType {
  currentTheme: ThemeName
  theme: Theme
  setTheme: (theme: ThemeName) => void
  nextTheme: () => void
  themeList: Array<{ key: ThemeName; name: string; icon: string; description: string }>
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState<ThemeName>('dark')

  // LocalStorage'dan tema yükle
  useEffect(() => {
    const savedTheme = localStorage.getItem('film-carki-theme') as ThemeName
    if (savedTheme && themes[savedTheme]) {
      setCurrentTheme(savedTheme)
    }
  }, [])

  // Tema değişikliklerini kaydet
  useEffect(() => {
    localStorage.setItem('film-carki-theme', currentTheme)
    
    // Body class'ını güncelle
    document.body.className = `${themes[currentTheme].colors.background.main} min-h-screen transition-all duration-700`
  }, [currentTheme])

  const setTheme = (theme: ThemeName) => {
    setCurrentTheme(theme)
  }

  const nextTheme = () => {
    const themeKeys = Object.keys(themes) as ThemeName[]
    const currentIndex = themeKeys.indexOf(currentTheme)
    const nextIndex = (currentIndex + 1) % themeKeys.length
    setCurrentTheme(themeKeys[nextIndex])
  }

  const themeList = Object.entries(themes).map(([key, theme]) => ({
    key: key as ThemeName,
    name: theme.name,
    icon: theme.icon,
    description: theme.description
  }))

  const value: ThemeContextType = {
    currentTheme,
    theme: themes[currentTheme],
    setTheme,
    nextTheme,
    themeList
  }

  return (
    <ThemeContext.Provider value={value}>
      <div className={`${themes[currentTheme].colors.background.main} transition-all duration-700`}>
        {children}
      </div>
    </ThemeContext.Provider>
  )
}
