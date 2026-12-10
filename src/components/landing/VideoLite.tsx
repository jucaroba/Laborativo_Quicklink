'use client'

import { useState } from 'react'

type Props = {
  src: string
  poster: string
  title: string
}

// Video alojado en nuestro servidor (sin YouTube). Igual que YouTubeLite:
// muestra la portada con el botón de play y solo carga el video al hacer clic.
export default function VideoLite({ src, poster, title }: Props) {
  const [activated, setActivated] = useState(false)

  if (activated) {
    return (
      <video
        src={src}
        poster={poster}
        title={title}
        controls
        autoPlay
        playsInline
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', background: '#000' }}
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setActivated(true)}
      aria-label={`Reproducir: ${title}`}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        padding: 0,
        border: 0,
        cursor: 'pointer',
        backgroundColor: '#0a0a0a',
        backgroundImage: `url('${poster}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <span
        aria-hidden
        style={{
          width: 88,
          height: 88,
          border: '2px solid #fff',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(0,0,0,.4)',
        }}
      >
        <svg width="28" height="32" viewBox="0 0 28 32" fill="#fff" style={{ marginLeft: 4 }}>
          <polygon points="0,0 28,16 0,32" />
        </svg>
      </span>
    </button>
  )
}
