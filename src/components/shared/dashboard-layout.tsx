'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/shared/sidebar'
import { Header } from '@/components/shared/header'
import { OnlineStatus } from '@/components/shared/online-status'
import { StoreInitializer } from '@/components/shared/store-initializer'
import { Menu, X } from 'lucide-react'
import type { UserRole, User, Entity } from '@/types'

interface DashboardLayoutProps {
  children: React.ReactNode
  basePath: string
  role: UserRole
  user: User
  entity: Entity | null
}

export function DashboardLayout({ children, basePath, role, user, entity }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-cream-100">
      <StoreInitializer user={user} entity={entity} />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — hidden on mobile, slide-in on toggle */}
      <div className={`fixed inset-y-0 left-0 z-50 transition-transform duration-300 lg:relative lg:translate-x-0 lg:z-auto ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar
          basePath={basePath}
          role={role}
          onNavigate={() => setSidebarOpen(false)}
        />
      </div>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <OnlineStatus />

        {/* Mobile header bar */}
        <div className="flex items-center gap-3 border-b border-cream-400 bg-white px-4 py-3 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-sm text-forest-700 hover:bg-forest-50"
          >
            <Menu className="h-5 w-5" />
          </button>
          <img src="/logo-orchidee.png" alt="Orchidée" className="h-7 w-auto object-contain" />
        </div>

        <Header />

        <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
