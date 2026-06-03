import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const CalendarContext = createContext(null)

export function CalendarProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading,       setIsLoading]       = useState(true)

  const checkStatus = useCallback(async () => {
    try {
      const res  = await fetch('/api/auth/status')
      const data = await res.json()
      if (data.authenticated) {
        if (data.needsRefresh) {
          // Silently refresh in the background
          const r = await fetch('/api/auth/refresh', { method: 'POST' })
          setIsAuthenticated(r.ok)
        } else {
          setIsAuthenticated(true)
        }
      } else {
        setIsAuthenticated(false)
      }
    } catch {
      setIsAuthenticated(false)
    } finally {
      setIsLoading(false)
    }
  }, [])

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setIsAuthenticated(false)
  }

  async function createEvent(eventData) {
    const res  = await fetch('/api/calendar/create-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eventData),
    })
    const data = await res.json()
    if (!res.ok && data.needsAuth) setIsAuthenticated(false)
    return data
  }

  useEffect(() => { checkStatus() }, [checkStatus])

  // Handle ?calendar=connected redirect from OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const cal = params.get('calendar')
    if (cal === 'connected') {
      setIsAuthenticated(true)
      setIsLoading(false)
    }
    if (cal) {
      const url = new URL(window.location)
      url.searchParams.delete('calendar')
      url.searchParams.delete('reason')
      window.history.replaceState({}, '', url.toString())
    }
  }, [])

  return (
    <CalendarContext.Provider value={{ isAuthenticated, isLoading, logout, createEvent, checkStatus }}>
      {children}
    </CalendarContext.Provider>
  )
}

export const useCalendar = () => useContext(CalendarContext)
