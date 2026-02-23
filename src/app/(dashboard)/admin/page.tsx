import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { TrendingUp, FileText, Package, Bell, CreditCard, ShoppingCart } from 'lucide-react'
import { formatFCFA, formatDate } from '@/lib/utils'

async function getDashboardStats(entityId: string) {
  const supabase = await createClient()
  const today = new Date().toISOString().split('T')[0]

  const [invoices, stock, orders, notifications, cashSession] = await Promise.all([
    supabase.from('invoices').select('total_sell, status').eq('entity_id', entityId).eq('date', today),
    supabase.from('stock').select('quantity, min_threshold').eq('entity_id', entityId),
    supabase.from('orders').select('id', { count: 'exact' }).eq('entity_id', entityId).eq('status', 'pending_validation'),
    supabase.from('notifications').select('id', { count: 'exact' }).eq('entity_id', entityId).eq('status', 'pending'),
    supabase.from('cash_sessions').select('id, opening_amount').eq('entity_id', entityId).eq('status', 'open').limit(1),
  ])

  const validated = invoices.data?.filter((i) => i.status === 'validated') ?? []
  const totalSalesToday = validated.reduce((s, i) => s + i.total_sell, 0)
  const lowStockCount = stock.data?.filter((s) => s.quantity <= s.min_threshold).length ?? 0

  return {
    totalSalesToday,
    invoiceCount: invoices.data?.length ?? 0,
    lowStockCount,
    pendingOrders: orders.count ?? 0,
    pendingNotifications: notifications.count ?? 0,
    sessionOpen: (cashSession.data?.length ?? 0) > 0,
  }
}

export default async function AdminDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('entity_id, full_name')
    .eq('id', user.id)
    .single()

  if (!profile?.entity_id) redirect('/login')

  const stats = await getDashboardStats(profile.entity_id)

  const cards = [
    {
      label: 'Ventes du jour',
      value: formatFCFA(stats.totalSalesToday),
      icon: TrendingUp,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
    },
    {
      label: 'Factures du jour',
      value: stats.invoiceCount.toString(),
      icon: FileText,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: 'Ruptures de stock',
      value: stats.lowStockCount.toString(),
      icon: Package,
      color: stats.lowStockCount > 0 ? 'text-red-600' : 'text-green-600',
      bg: stats.lowStockCount > 0 ? 'bg-red-50' : 'bg-green-50',
    },
    {
      label: 'Commandes en attente',
      value: stats.pendingOrders.toString(),
      icon: ShoppingCart,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      label: 'Notifications',
      value: stats.pendingNotifications.toString(),
      icon: Bell,
      color: 'text-gray-600',
      bg: 'bg-gray-100',
    },
    {
      label: 'Session caisse',
      value: stats.sessionOpen ? 'Ouverte' : 'Fermée',
      icon: CreditCard,
      color: stats.sessionOpen ? 'text-green-600' : 'text-gray-500',
      bg: stats.sessionOpen ? 'bg-green-50' : 'bg-gray-100',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="mt-0.5 text-sm text-gray-500">
          {formatDate(new Date().toISOString())} — Bonjour, {profile.full_name}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="rounded-sm border border-gray-200 bg-white p-4 shadow-sm">
              <div className={`mb-3 inline-flex h-8 w-8 items-center justify-center rounded-sm ${card.bg}`}>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </div>
              <div className="text-lg font-bold text-gray-900">{card.value}</div>
              <div className="mt-0.5 text-xs text-gray-500">{card.label}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
