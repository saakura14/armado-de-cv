import { useCallback, useEffect, useState } from 'react'

/** A choice remembered on this device and shared by everything on the screen that uses it (`event` tells the others). */
export function useSaved(key: string, event: string) {
  const [value, setValue] = useState<string | null>(null)
  useEffect(() => {
    const read = () => { try { setValue(localStorage.getItem(key)) } catch { /* private mode */ } }
    read()
    window.addEventListener(event, read)
    return () => window.removeEventListener(event, read)
  }, [key, event])
  const save = useCallback((next: string) => {
    try { localStorage.setItem(key, next) } catch { /* private mode */ }
    setValue(next)
    window.dispatchEvent(new Event(event))
  }, [key, event])
  return [value, save] as const
}
