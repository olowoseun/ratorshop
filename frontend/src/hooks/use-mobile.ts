import { useEffect, useState } from 'react'

// Tailwind's md breakpoint
const MOBILE_BREAKPOINT = 768

/** True below the md breakpoint; follows the window as it resizes */
export function useIsMobile() {
  const query = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setIsMobile(mql.matches)
    mql.addEventListener('change', onChange)
    onChange()
    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return isMobile
}
