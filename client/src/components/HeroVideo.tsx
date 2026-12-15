import { useEffect, useRef, useState } from 'react'
import video720 from '../asset/hero-720.mp4'
import video540 from '../asset/hero-540.mp4'
import poster from '../asset/hero-poster.jpg'

/**
 * Full-bleed looping video behind the hero text. It stays a still poster image for people who
 * prefer reduced motion or have Data Saver on, and it pauses when scrolled out of view.
 */
export function HeroVideo() {
  const box = useRef<HTMLDivElement>(null)
  const vid = useRef<HTMLVideoElement>(null)
  const [allowed, setAllowed] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    setAllowed(!reduce && !conn?.saveData)
  }, [])

  useEffect(() => {
    const el = box.current
    if (!allowed || !el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => {
      const v = vid.current
      if (!v) return
      if (e.isIntersecting) void v.play().catch(() => {})
      else v.pause()
    })
    io.observe(el)
    return () => io.disconnect()
  }, [allowed])

  const src = window.innerWidth < 700 ? video540 : video720
  return (
    <div className="hx-video" ref={box} aria-hidden="true">
      <img className="hx-video-poster" src={poster} alt="" />
      {allowed && (
        <video ref={vid} className={`hx-video-el${ready ? ' ready' : ''}`} src={src} poster={poster}
          autoPlay muted loop playsInline preload="auto" onCanPlay={() => setReady(true)} />
      )}
      <div className="hx-video-shade" />
    </div>
  )
}
