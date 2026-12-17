import { useEffect, useState } from 'react'

// Every desktop/laptop renders the page at this width and is then scaled to fit,
// so Windows display scaling (100/125/150%) and screen size don't change the layout.
const DESIGN_WIDTH = 1536

// Below this width Webflow switches to its tablet/mobile (hamburger) layout,
// which is used at its natural size.
const DESKTOP_MIN_WIDTH = 992

function getScale() {
  const width = document.documentElement.clientWidth
  return width >= DESKTOP_MIN_WIDTH ? width / DESIGN_WIDTH : 1
}

export function useDesignScale() {
  const [scale, setScale] = useState(getScale)

  useEffect(() => {
    const update = () => setScale(getScale())
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return scale
}
