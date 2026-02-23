'use client'

import { Search } from 'lucide-react'
import { useAppStore } from '@/stores/app-store'
import { roleLabels } from '@/lib/design-system'
import { NotificationCenter } from '@/components/shared/notification-center'
import type { UserRole } from '@/types'

export function Header() {
  const user = useAppStore((s) => s.user)
  const entity = useAppStore((s) => s.entity)

  const initials = user?.full_name
    ?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() ?? '?'

  return (
    <header className="hidden lg:flex h-14 items-center justify-between border-b border-cream-400 bg-white px-6 flex-shrink-0">
      <div className="flex items-center gap-3">
        {entity && (
          <div className="h-5 w-0.5 rounded-full bg-gold-500" />
        )}
        <span className="text-sm font-medium text-bark-600">{entity?.name ?? 'Toutes entités'}</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-bark-300" />
          <input
            type="text"
            placeholder="Rechercher..."
            className="h-8 w-48 rounded-sm border border-cream-400 bg-cream-50 pl-8 pr-3 text-sm placeholder:text-bark-300 focus:border-forest-500 focus:outline-none focus:ring-1 focus:ring-forest-500"
          />
        </div>

        {user && (
          <NotificationCenter
            userId={user.id}
            entityId={user.entity_id}
            role={user.role}
          />
        )}

        <div className="flex items-center gap-2 border-l border-cream-400 pl-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-sm bg-forest-100 text-xs font-semibold text-forest-700">
            {initials}
          </div>
          <div>
            <div className="text-xs font-medium text-forest-900">{user?.full_name}</div>
            <div className="text-xs text-bark-400">{roleLabels[user?.role as UserRole] ?? ''}</div>
          </div>
        </div>
      </div>
    </header>
  )
}
