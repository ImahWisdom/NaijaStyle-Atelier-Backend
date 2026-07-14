import { useEffect, useState } from 'react'
import { apiFetch } from '../utils/api'
import { FiShield, FiTrash2, FiUser } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'

interface User {
  _id: string
  name: string
  email: string
  role: 'customer' | 'admin'
  createdAt: string
}

export default function Users() {
  const { user: me } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const load = () => {
    apiFetch('/api/users')
      .then(setUsers)
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const toggleRole = async (user: User) => {
    const newRole = user.role === 'admin' ? 'customer' : 'admin'
    try {
      const updated = await apiFetch(`/api/users/${user._id}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role: newRole }),
      })
      setUsers(prev => prev.map(u => u._id === user._id ? updated : u))
    } catch (e: any) { alert(e.message) }
  }

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/users/${id}`, { method: 'DELETE' })
      setUsers(prev => prev.filter(u => u._id !== id))
    } catch (e: any) { alert(e.message) }
    finally { setDeleteId(null) }
  }

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  const admins = users.filter(u => u.role === 'admin').length
  const customers = users.filter(u => u.role === 'customer').length

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Users</h1>
        <p className="text-gray-500 text-sm mt-1">{users.length} total · {admins} admin{admins !== 1 ? 's' : ''} · {customers} customer{customers !== 1 ? 's' : ''}</p>
      </div>

      <div className="mb-5">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name or email…" className="input max-w-xs" />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['User', 'Email', 'Role', 'Joined', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i}>
                  {[...Array(5)].map((_, j) => (
                    <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                  ))}
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-12 text-center text-gray-400">No users found.</td></tr>
            ) : filtered.map(user => (
              <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      user.role === 'admin' ? 'bg-gold/20 text-yellow-800' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {user.name[0]?.toUpperCase()}
                    </div>
                    <span className="font-medium">{user.name}</span>
                    {user._id === me?.id && <span className="badge bg-blue-100 text-blue-600 text-[10px]">You</span>}
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500">{user.email}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${user.role === 'admin' ? 'bg-gold/20 text-yellow-800' : 'bg-gray-100 text-gray-600'}`}>
                    {user.role === 'admin' ? <FiShield size={10} className="mr-1 inline" /> : <FiUser size={10} className="mr-1 inline" />}
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">
                  {new Date(user.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {user._id !== me?.id && (
                      <>
                        <button onClick={() => toggleRole(user)}
                          className="btn-ghost btn py-1 px-2 text-xs flex items-center gap-1"
                          title={user.role === 'admin' ? 'Demote to customer' : 'Promote to admin'}>
                          <FiShield size={12} />
                          {user.role === 'admin' ? 'Demote' : 'Make Admin'}
                        </button>
                        <button onClick={() => setDeleteId(user._id)}
                          className="btn p-1.5 text-red-400 hover:bg-red-50 border border-transparent hover:border-red-100 rounded">
                          <FiTrash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl p-6 w-80 shadow-xl">
            <h3 className="font-semibold mb-2">Delete User?</h3>
            <p className="text-gray-500 text-sm mb-5">This will permanently remove this user account.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setDeleteId(null)} className="btn-ghost btn">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="btn-danger btn">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
