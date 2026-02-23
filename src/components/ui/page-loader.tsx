'use client'

import { useEffect, useState } from 'react'

/* ─── Progress Vine — barre de navigation ────────────────── */
export function ProgressVine({ progress }: { progress: number }) {
  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] h-0.5 bg-forest-900/10">
      <div
        className="h-full transition-all duration-300 ease-out relative"
        style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #2C5219, #C9881A, #4E8430)' }}
      >
        <div className="absolute -right-1.5 -top-1.5 h-4 w-4">
          <svg viewBox="0 0 16 16" className="w-full h-full animate-spin-slow">
            {[0,60,120,180,240,300].map((deg, i) => (
              <ellipse key={i} cx="8" cy="3.5" rx="2" ry="3.5"
                fill={i % 2 === 0 ? '#C9881A' : '#4E8430'} opacity="0.9"
                transform={`rotate(${deg} 8 8)`} />
            ))}
            <circle cx="8" cy="8" r="2" fill="#C9881A" />
          </svg>
        </div>
      </div>
    </div>
  )
}

/* ─── PageLoader — écran de chargement ───────────────────── */
export function PageLoader({ message = 'Chargement', submessage }: { message?: string; submessage?: string }) {
  const [progress, setProgress] = useState(0)
  const [blooming, setBlooming] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setProgress(30), 100)
    const t2 = setTimeout(() => setProgress(60), 400)
    const t3 = setTimeout(() => setProgress(82), 700)
    const t4 = setTimeout(() => setProgress(95), 1000)
    const t5 = setTimeout(() => setBlooming(true), 800)
    return () => [t1,t2,t3,t4,t5].forEach(clearTimeout)
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-cream-100">
      {/* Fond radial subtil */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 60%, rgba(201,136,26,0.06) 0%, transparent 70%), radial-gradient(ellipse 40% 40% at 50% 30%, rgba(44,82,25,0.05) 0%, transparent 70%)' }} />

      <div className="relative flex flex-col items-center gap-6">
        {/* SVG botanique — taille réduite et proportionnée */}
        <svg width="120" height="140" viewBox="0 0 120 140" className="overflow-visible">
          {/* Sol */}
          <ellipse cx="60" cy="128" rx="22" ry="5" fill="#C9881A" opacity="0.12" />

          {/* Racines */}
          {[-1,0,1].map((i) => (
            <path key={i}
              d={`M60 128 Q${60+i*10} 133 ${60+i*16} 136`}
              stroke="#7A4E2A" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.35"
              style={{ animation: `root-grow 0.5s ease-out ${0.05+Math.abs(i)*0.1}s both` }} />
          ))}

          {/* Tige principale — plus courte */}
          <path
            d="M60 128 Q58 115 60 102 Q62 88 59 74 Q57 62 60 50 Q62 42 60 32"
            stroke="#2C5219" strokeWidth="2.2" fill="none" strokeLinecap="round"
            style={{ strokeDasharray: 110, strokeDashoffset: 110, animation: 'stem-grow 0.9s ease-out both' }} />

          {/* Feuilles — 4 au lieu de 5, mieux proportionnées */}
          {[
            { delay: 0.15, x: -14, y: 98,  rot: -42, rx: 5,  ry: 10, color: '#4E8430' },
            { delay: 0.30, x:  16, y: 78,  rot:  38, rx: 4.5,ry: 9,  color: '#5E9840' },
            { delay: 0.45, x: -15, y: 62,  rot: -46, rx: 4,  ry: 8,  color: '#3A6822' },
            { delay: 0.60, x:  13, y: 46,  rot:  36, rx: 3.5,ry: 7,  color: '#4E8430' },
          ].map((l, i) => (
            <g key={i} transform={`translate(${l.x+60},${l.y}) rotate(${l.rot})`}
              style={{ animation: `leaf-unfurl 0.55s ease-out ${l.delay}s both` }}>
              <ellipse cx="0" cy={-l.ry/2} rx={l.rx} ry={l.ry} fill={l.color} opacity="0.88" />
              <line x1="0" y1="0" x2="0" y2={-l.ry*1.1} stroke="#2C5219" strokeWidth="0.7" opacity="0.4" />
            </g>
          ))}

          {/* Fleur orchidée au sommet — proportionnée à la tige */}
          <g transform="translate(60,30)"
            style={{
              opacity: blooming ? 1 : 0,
              animation: blooming ? 'flower-bloom 0.7s cubic-bezier(0.34,1.56,0.64,1) both' : 'none',
            }}>
            {/* 6 pétales */}
            {[0,60,120,180,240,300].map((deg, i) => (
              <ellipse key={i} cx="0" cy="-9" rx="4.5" ry="8.5"
                fill={i % 2 === 0 ? '#C9881A' : '#D9A030'} opacity="0.92"
                transform={`rotate(${deg})`}
                style={{ transformOrigin: '0 0' }} />
            ))}
            {/* Centre */}
            <circle cx="0" cy="0" r="4.5" fill="#8B5E0A" />
            <circle cx="0" cy="0" r="2.5" fill="#FDF0D0" />
            <circle cx="0" cy="0" r="1" fill="#C9881A" />
          </g>

          {/* Bouton floral (avant éclosion) */}
          {!blooming && (
            <ellipse cx="60" cy="28" rx="3.5" ry="6" fill="#4E8430" opacity="0.7"
              style={{ animation: 'stem-grow 0.9s ease-out 0.5s both' }} />
          )}
        </svg>

        {/* Texte + barre */}
        <div className="flex flex-col items-center gap-3">
          <p className="font-heading text-lg font-semibold text-forest-800 tracking-wide">
            {message}<LoadingDots />
          </p>
          {submessage && <p className="text-xs text-bark-400">{submessage}</p>}

          <div className="w-40 h-[3px] rounded-full bg-cream-400 overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #2C5219 0%, #C9881A 100%)' }} />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes stem-grow {
          from { stroke-dashoffset: 110; }
          to   { stroke-dashoffset: 0; }
        }
        @keyframes leaf-unfurl {
          from { transform: scale(0) rotate(-25deg); opacity: 0; }
          to   { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes flower-bloom {
          0%   { transform: scale(0) rotate(-90deg); opacity: 0; }
          70%  { transform: scale(1.15) rotate(5deg); }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes root-grow {
          from { stroke-dasharray: 0 30; }
          to   { stroke-dasharray: 30 0; }
        }
        @keyframes spin-slow {
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow { animation: spin-slow 3s linear infinite; }
      `}</style>
    </div>
  )
}

function LoadingDots() {
  const [n, setN] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setN((c) => (c + 1) % 4), 400)
    return () => clearInterval(t)
  }, [])
  return <span className="inline-block w-5 text-left text-gold-600">{'.'.repeat(n)}</span>
}

/* ─── Skeletons ──────────────────────────────────────────── */
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="rounded-sm border border-cream-400 bg-white overflow-hidden animate-pulse">
      <div className="h-10 bg-forest-50 border-b border-cream-400 flex items-center px-4 gap-4">
        {[40,25,20,15].map((w, i) => <div key={i} className="h-3 rounded-sm bg-forest-100" style={{ width: `${w}%` }} />)}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 border-b border-cream-200 flex items-center px-4 gap-4" style={{ opacity: 1 - i * 0.12 }}>
          {[35,20,25,12].map((w, j) => <div key={j} className="h-2.5 rounded-sm bg-cream-300" style={{ width: `${w}%` }} />)}
        </div>
      ))}
    </div>
  )
}

export function CardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-sm border border-cream-400 bg-white p-4 space-y-2" style={{ opacity: 1 - i * 0.1 }}>
          <div className="h-2 w-16 rounded-sm bg-cream-300" />
          <div className="h-6 w-24 rounded-sm bg-cream-400" />
          <div className="h-2 w-20 rounded-sm bg-cream-200" />
        </div>
      ))}
    </div>
  )
}

export function InlineLoader({ size = 'sm' }: { size?: 'sm' | 'md' }) {
  const s = size === 'sm' ? 16 : 24
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" className="animate-spin" style={{ animationDuration: '1.2s' }}>
      {[0,45,90,135,180,225,270,315].map((deg, i) => (
        <circle key={i} cx="12" cy="4" r="2" fill="#2C5219"
          opacity={0.15 + i * 0.1} transform={`rotate(${deg} 12 12)`} />
      ))}
    </svg>
  )
}
