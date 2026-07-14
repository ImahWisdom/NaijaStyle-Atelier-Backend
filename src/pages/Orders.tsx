import { useEffect, useState } from 'react'
import { apiFetch } from '../utils/api'
import { FiChevronDown, FiChevronUp } from 'react-icons/fi'

interface OrderItem { name: string; image: string; price: number; quantity: number }
interface Order {
  _id: string
  email: string
  items: OrderItem[]
  total: number
  reference: string
  status: string
  createdAt: string
}

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    apiFetch('/api/orders')
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const filtered = orders.filter(o =>
    o.email.toLowerCase().includes(search.toLowerCase()) ||
    o.reference.toLowerCase().includes(search.toLowerCase())
  )

  const totalRevenue = orders.reduce((s, o) => s + o.total, 0)

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Orders</h1>
        <p className="text-gray-500 text-sm mt-1">
          {orders.length} orders · ${totalRevenue.toLocaleString()} total revenue
        </p>
      </div>

      <div className="mb-5">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by email or reference…" className="input max-w-xs" />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['Reference', 'Customer', 'Items', 'Total', 'Status', 'Date', ''].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i}>
                  {[...Array(7)].map((_, j) => (
                    <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                  ))}
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400">No orders found.</td></tr>
            ) : filtered.map(order => (
              <>
                <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{order.reference.slice(-10)}</td>
                  <td className="px-4 py-3 font-medium">{order.email}</td>
                  <td className="px-4 py-3 text-gray-500">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</td>
                  <td className="px-4 py-3 font-semibold">${order.total.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${order.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => setExpanded(expanded === order._id ? null : order._id)}
                      className="text-gray-400 hover:text-black transition-colors">
                      {expanded === order._id ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
                    </button>
                  </td>
                </tr>
                {expanded === order._id && (
                  <tr key={`${order._id}-expand`}>
                    <td colSpan={7} className="px-4 py-4 bg-gray-50">
                      <div className="flex flex-wrap gap-3">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex items-center gap-3 bg-white border border-gray-100 rounded-lg px-3 py-2">
                            <img src={item.image} alt={item.name} className="w-10 h-10 object-cover rounded" />
                            <div>
                              <p className="text-sm font-medium">{item.name}</p>
                              <p className="text-xs text-gray-400">${item.price} × {item.quantity}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-gray-400 mt-3 font-mono">Full ref: {order.reference}</p>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
