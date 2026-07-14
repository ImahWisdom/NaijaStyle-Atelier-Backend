import { useEffect, useState } from 'react'
import { apiFetch } from '../utils/api'
import { FiPackage, FiShoppingBag, FiUsers, FiDollarSign } from 'react-icons/fi'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

interface Stats {
  totalProducts: number
  totalOrders: number
  totalRevenue: number
  totalUsers: number
  recentOrders: {
    _id: string
    email: string
    total: number
    status: string
    createdAt: string
    items: { name: string; quantity: number }[]
  }[]
  monthlySales: { month: string; revenue: number }[]
}

const statCards = (s: Stats) => [
  { label: 'Total Products', value: s.totalProducts, icon: FiPackage, color: 'bg-blue-50 text-blue-600' },
  { label: 'Total Orders', value: s.totalOrders, icon: FiShoppingBag, color: 'bg-green-50 text-green-600' },
  { label: 'Total Revenue', value: `$${s.totalRevenue.toLocaleString()}`, icon: FiDollarSign, color: 'bg-gold/10 text-yellow-700' },
  { label: 'Registered Users', value: s.totalUsers, icon: FiUsers, color: 'bg-purple-50 text-purple-600' },
]

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      apiFetch('/api/products'),
      apiFetch('/api/orders'),
      apiFetch('/api/users'),
      apiFetch('/api/orders/stats'),
    ]).then(([products, orders, users, orderStats]) => {
      // Build monthly sales from orders
      const monthMap: Record<string, number> = {}
      orders.forEach((o: any) => {
        const month = new Date(o.createdAt).toLocaleString('default', { month: 'short' })
        monthMap[month] = (monthMap[month] || 0) + o.total
      })
      const monthlySales = Object.entries(monthMap).map(([month, revenue]) => ({ month, revenue }))

      setStats({
        totalProducts: products.length,
        totalOrders: orders.length,
        totalRevenue: orderStats.totalRevenue,
        totalUsers: users.length,
        recentOrders: orders.slice(0, 5),
        monthlySales,
      })
    }).catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="p-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card p-5 animate-pulse h-24" />
        ))}
      </div>
    </div>
  )

  if (!stats) return <div className="p-8 text-gray-400">Failed to load dashboard.</div>

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back — here's what's happening.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards(stats).map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-500">{label}</p>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
                <Icon size={16} />
              </div>
            </div>
            <p className="text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue chart */}
        <div className="card p-6">
          <h2 className="font-semibold mb-5">Monthly Revenue</h2>
          {stats.monthlySales.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No sales data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats.monthlySales} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                <Tooltip formatter={(v: number) => [`$${v}`, 'Revenue']} />
                <Bar dataKey="revenue" fill="#D4B78F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent orders */}
        <div className="card p-6">
          <h2 className="font-semibold mb-5">Recent Orders</h2>
          {stats.recentOrders.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No orders yet</div>
          ) : (
            <div className="flex flex-col gap-3">
              {stats.recentOrders.map(order => (
                <div key={order._id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium truncate max-w-[180px]">{order.email}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {order.items.map(i => `${i.name} ×${i.quantity}`).join(', ').slice(0, 40)}…
                    </p>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p className="text-sm font-semibold">${order.total.toFixed(2)}</p>
                    <span className={`badge text-[10px] mt-1 ${
                      order.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
