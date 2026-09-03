'use client'

import { useEffect } from 'react'
import { useState } from 'react'
import Image from 'next/image'
import { type Testimonio } from '@/components/landing/TestimoniosCarouselV2'

type Props = {
  testimonios: Testimonio[]
  autoAdvanceMs?: number
}

export default function TestimoniosCarouselMobile({ testimonios, autoAdvanceMs = 8000 }: Props) {
  const [index, setIndex] = useState(0)
  const total = testimonios.length
  const t = testimonios[index]

  // Auto-avance de a uno; se reinicia cada vez que cambia el índice
  // (también al navegar manualmente).
  useEffect(() => {
    const timer = setTimeout(() => {
      setIndex(i => (i + 1) % total)
    }, autoAdvanceMs)
    return () => clearTimeout(timer)
  }, [index, autoAdvanceMs, total])

  const go = (delta: number) => {
    setIndex(i => ((i + delta) % total + total) % total)
  }

  return (
    <div className="testimonios-v2-wrap">
      <div className="testimonios-v2-track">
        <article key={index} className="testimonios-v2-card" style={{ animation: 'testimonioFadeIn .35s ease' }}>
          <div className="testimonios-v2-photo">
            {t.photo ? (
              <Image
                src={t.photo}
                alt={t.name}
                fill
                style={{ objectFit: 'cover' }}
                sizes="100vw"
              />
            ) : (
              <div className="testimonios-v2-photo-fallback">{t.name.charAt(0)}</div>
            )}
          </div>

          <h3 className="testimonios-v2-name">{t.name}</h3>

          <span className="chip testimonios-v2-company">{t.company}</span>

          <blockquote className="testimonios-v2-quote">{`“${t.quote}”`}</blockquote>
        </article>
      </div>

      {/* Controles */}
      <div className="testimonios-v2-controls">
        <button type="button" onClick={() => go(-1)} aria-label="Anterior" className="testimonios-nav">
          <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
            <path d="M19 7H1M1 7L7 1M1 7L7 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
          </svg>
        </button>

        <div className="testimonios-v2-dots" aria-label="Progreso del carrusel">
          {testimonios.map((_, i) => (
            <span key={i} className={`testimonios-v2-dot${i === index ? ' is-active' : ''}`} />
          ))}
        </div>

        <button type="button" onClick={() => go(1)} aria-label="Siguiente" className="testimonios-nav">
          <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
            <path d="M1 7H19M19 7L13 1M19 7L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
          </svg>
        </button>
      </div>
    </div>
  )
}
