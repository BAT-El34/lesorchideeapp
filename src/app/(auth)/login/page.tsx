'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, LogIn, AlertCircle, Leaf } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import Image from 'next/image'

const LOCKOUT_KEY = 'login_attempts'
const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 30 * 60 * 1000

function getAttemptData() {
  try { return JSON.parse(localStorage.getItem(LOCKOUT_KEY) ?? '{"count":0,"since":0}') }
  catch { return { count: 0, since: 0 } }
}
function isLockedOut() {
  const { count, since } = getAttemptData()
  if (count >= MAX_ATTEMPTS) {
    if (Date.now() - since < LOCKOUT_MS) return true
    localStorage.removeItem(LOCKOUT_KEY)
  }
  return false
}
function recordFailedAttempt() {
  const d = getAttemptData()
  if (d.count === 0) d.since = Date.now()
  d.count += 1
  localStorage.setItem(LOCKOUT_KEY, JSON.stringify(d))
}
function clearAttempts() { localStorage.removeItem(LOCKOUT_KEY) }

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const getRemainingAttempts = () => Math.max(0, MAX_ATTEMPTS - getAttemptData().count)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLockedOut()) {
      setError('Compte temporairement bloqué. Réessayez dans 30 minutes.')
      return
    }
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError || !data.user) {
      recordFailedAttempt()
      const remaining = getRemainingAttempts()
      setError(remaining > 0 ? `Identifiants invalides. ${remaining} tentative${remaining > 1 ? 's' : ''} restante${remaining > 1 ? 's' : ''}.` : 'Compte bloqué après trop de tentatives.')
      setLoading(false)
      return
    }
    clearAttempts()
    const { data: profile } = await supabase.from('users').select('role').eq('id', data.user.id).single()
    const role = profile?.role ?? 'vendeur'
    const routes: Record<string, string> = {
      super_admin: '/super-admin', admin: '/admin', manager: '/manager',
      vendeur: '/vendeur', caissier: '/caissier', readonly: '/readonly',
    }
    router.push(routes[role] ?? '/admin')
  }

  return (
    <div className="flex min-h-screen">
      {/* Panneau gauche — décoration botanique */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-forest-800 p-12 relative overflow-hidden">
        {/* Motif décoratif */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-gold-400 blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-sage-400 blur-3xl translate-y-1/2 -translate-x-1/2" />
        </div>

        <div className="relative">
          <div className="flex items-center gap-3 mb-2">
            <Leaf className="h-5 w-5 text-gold-400" />
            <span className="text-gold-300 text-xs font-medium tracking-[0.2em] uppercase">Gestion commerciale</span>
          </div>
          <h1 className="font-heading text-5xl font-semibold text-white leading-tight">
            Orchidée<br />
            <span className="text-gold-300">Nature</span>
          </h1>
          <p className="mt-4 text-forest-300 text-sm leading-relaxed max-w-xs">
            Système de gestion multi-entités pour vos cosmétiques et épices.
            Stocks, ventes, caisse et rapports en un seul endroit.
          </p>
        </div>

        <div className="relative space-y-4">
          {[
            { label: 'Gestion des stocks', desc: 'Suivi en temps réel, alertes automatiques' },
            { label: 'Interface caisse', desc: 'Ventes rapides, sessions sécurisées' },
            { label: 'Analyse IA', desc: 'Rapports intelligents multi-agences' },
          ].map(({ label, desc }) => (
            <div key={label} className="flex items-start gap-3">
              <div className="mt-1 h-1.5 w-1.5 rounded-full bg-gold-400 shrink-0" />
              <div>
                <div className="text-sm font-medium text-white">{label}</div>
                <div className="text-xs text-forest-400">{desc}</div>
              </div>
            </div>
          ))}
          <div className="pt-4 border-t border-forest-700">
            <p className="text-xs text-forest-500">© 2026 Orchidée Nature — Tous droits réservés</p>
          </div>
        </div>
      </div>

      {/* Panneau droit — formulaire */}
      <div className="flex flex-1 flex-col items-center justify-center bg-cream-100 px-6 py-12">
        <div className="w-full max-w-sm">
          {/* Logo */}
          <div className="mb-8 text-center">
            <div className="inline-flex flex-col items-center gap-3">
              <img
                src="/logo-orchidee.png"
                alt="Orchidée Nature"
                className="h-16 w-auto object-contain"
              />
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-gold-400 to-transparent" />
              <p className="text-xs text-bark-400 tracking-widest uppercase">Espace de connexion</p>
            </div>
          </div>

          <div className="rounded-sm border border-cream-400 bg-white p-7 shadow-botanical-md">
            <h2 className="font-heading text-2xl font-semibold text-forest-800 mb-6">Connexion</h2>

            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2 rounded-sm border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-bark-600">
                  Adresse e-mail
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="utilisateur@orchidee.com"
                  className="h-10 w-full rounded-sm border border-cream-400 bg-cream-50 px-3 text-sm text-forest-900 transition-colors placeholder:text-bark-300 focus:border-forest-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-forest-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-bark-600">
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-sm border border-cream-400 bg-cream-50 px-3 pr-10 text-sm text-forest-900 transition-colors placeholder:text-bark-300 focus:border-forest-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-forest-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-bark-400 hover:text-forest-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !email || !password}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-sm bg-forest-700 text-sm font-medium text-white transition-colors hover:bg-forest-800 disabled:opacity-60"
              >
                {loading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                {loading ? 'Connexion...' : 'Se connecter'}
              </button>
            </form>

            <div className="mt-5 flex items-center gap-2">
              <div className="h-px flex-1 bg-cream-300" />
              <Leaf className="h-3 w-3 text-sage-400" />
              <div className="h-px flex-1 bg-cream-300" />
            </div>

            <p className="mt-4 text-center text-xs text-bark-400">
              Accès réservé au personnel autorisé.
            </p>
            <p className="mt-2 text-center text-xs">
              <span className="text-bark-400">Pas encore de compte ? </span>
              <a href="/register" className="text-forest-600 hover:underline font-medium">
                Faire une demande d'accès
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
