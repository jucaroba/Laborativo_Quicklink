'use client'

import { useEffect, useRef, useState } from 'react'

type Props = {
  src: string
  poster: string
  title: string
}

// Video alojado en nuestro servidor (sin YouTube). Igual que YouTubeLite:
// muestra la portada con el botón de play y solo carga el video al hacer clic.
// Usa controles propios agrupados a la izquierda (play, contador, audio,
// pantalla completa) para que las flechas del carrusel, abajo a la derecha,
// no los tapen.
export default function VideoLite({ src, poster, title }: Props) {
  const [activated, setActivated] = useState(false)

  if (activated) return <Player src={src} poster={poster} title={title} />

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

function fmt(s: number) {
  if (!Number.isFinite(s) || s < 0) s = 0
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void }

function Player({ src, poster, title }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isFull, setIsFull] = useState(false)

  useEffect(() => {
    const onChange = () => setIsFull(document.fullscreenElement === wrapRef.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const togglePlay = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }

  const toggleMute = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
  }

  const toggleFull = () => {
    const wrap = wrapRef.current
    const v = videoRef.current as WebkitVideo | null
    if (!wrap || !v) return
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
    } else if (wrap.requestFullscreen) {
      wrap.requestFullscreen().catch(() => {})
    } else if (v.webkitEnterFullscreen) {
      // iPhone: solo permite pantalla completa nativa sobre el <video>
      v.webkitEnterFullscreen()
    }
  }

  const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current
    if (!v) return
    v.currentTime = Number(e.target.value)
    setTime(v.currentTime)
  }

  const pct = duration ? (time / duration) * 100 : 0

  return (
    <div ref={wrapRef} style={{ position: 'absolute', inset: 0, background: '#000' }}>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        title={title}
        autoPlay
        playsInline
        controlsList="nodownload noplaybackrate"
        disablePictureInPicture
        onContextMenu={(e) => e.preventDefault()}
        onClick={togglePlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', cursor: 'pointer' }}
      />

      {/* Barra de controles: todo a la izquierda; deja libre la esquina
          derecha donde van las flechas del carrusel (≈ 90px). */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: isFull ? '40px 20px 16px' : '40px 104px 12px 12px',
          background: 'linear-gradient(to top, rgba(0,0,0,.6), rgba(0,0,0,0))',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          color: '#fff',
          pointerEvents: 'none',
        }}
      >
        <button type="button" onClick={togglePlay} aria-label={playing ? 'Pausar' : 'Reproducir'} className="video-ctrl">
          {playing ? (
            <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor"><rect x="1" y="1" width="4" height="14" /><rect x="9" y="1" width="4" height="14" /></svg>
          ) : (
            <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor"><polygon points="1,1 13,8 1,15" /></svg>
          )}
        </button>

        <span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', padding: '0 6px' }}>
          {fmt(time)} / {fmt(duration)}
        </span>

        <button type="button" onClick={toggleMute} aria-label={muted ? 'Activar audio' : 'Silenciar'} className="video-ctrl">
          {muted ? (
            <svg width="18" height="16" viewBox="0 0 18 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 5.5h3.5L9 2v12l-4.5-3.5H1z" fill="currentColor" /><path d="M12 5.5l5 5M17 5.5l-5 5" /></svg>
          ) : (
            <svg width="18" height="16" viewBox="0 0 18 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 5.5h3.5L9 2v12l-4.5-3.5H1z" fill="currentColor" /><path d="M12 5a4 4 0 0 1 0 6M14.5 2.5a7.5 7.5 0 0 1 0 11" /></svg>
          )}
        </button>

        <button type="button" onClick={toggleFull} aria-label={isFull ? 'Salir de pantalla completa' : 'Pantalla completa'} className="video-ctrl">
          {isFull ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 1v5H1M10 1v5h5M6 15v-5H1M10 15v-5h5" /></svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 6V1h5M15 6V1h-5M1 10v5h5M15 10v5h-5" /></svg>
          )}
        </button>

        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={time}
          onChange={seek}
          aria-label="Progreso del video"
          className="video-progress"
          style={{ flex: 1, minWidth: 40, marginLeft: 8, ['--pct' as string]: `${pct}%` }}
        />
      </div>
    </div>
  )
}
