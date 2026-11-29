import { createContext, useContext, useSyncExternalStore } from 'react'

// Scene 2 ends on today's closed card, and scene 4 starts on that exact frame. Both
// scenes pin at the same spot under the top bar, so scene 2 records where the card sits
// (in stage pixels) and scene 4 draws it there before taking it into the diagram.
export const HANDOFF = '(min-width: 1280px) and (min-height: 620px)'
export const STAGE_TOP = 70

export const HandoffContext = createContext(null)

export function useHandoff() {
  return useContext(HandoffContext)
}

export function useMedia(query) {
  return useSyncExternalStore(
    (onChange) => {
      const m = window.matchMedia(query)
      m.addEventListener('change', onChange)
      return () => m.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
  )
}
