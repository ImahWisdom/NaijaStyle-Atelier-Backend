import { useEffect, useState } from 'react'
import { apiFetch } from '../utils/api'
import { FiMail, FiTrash2, FiExternalLink } from 'react-icons/fi'

interface Message {
  _id: string
  name: string
  email: string
  message: string
  read: boolean
  createdAt: string
}

export default function Messages() {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Message | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const load = () => {
    apiFetch('/api/messages')
      .then(setMessages)
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openMessage = async (msg: Message) => {
    setSelected(msg)
    if (!msg.read) {
      try {
        const updated = await apiFetch(`/api/messages/${msg._id}/read`, { method: 'PUT' })
        setMessages(prev => prev.map(m => m._id === msg._id ? updated : m))
      } catch { /* ignore */ }
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/messages/${id}`, { method: 'DELETE' })
      setMessages(prev => prev.filter(m => m._id !== id))
      if (selected?._id === id) setSelected(null)
    } catch (e: any) { alert(e.message) }
    finally { setDeleteId(null) }
  }

  const unreadCount = messages.filter(m => !m.read).length

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Messages</h1>
        <p className="text-gray-500 text-sm mt-1">
          {messages.length} total {unreadCount > 0 && <span className="text-gold font-medium">· {unreadCount} unread</span>}
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Message list */}
        <div className="lg:col-span-2 card overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-4">
              {[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />)}
            </div>
          ) : messages.length === 0 ? (
            <div className="p-12 text-center text-gray-400">No messages yet.</div>
          ) : (
            <div className="divide-y divide-gray-50 max-h-[70vh] overflow-y-auto">
              {messages.map(msg => (
                <button
                  key={msg._id}
                  onClick={() => openMessage(msg)}
                  className={`w-full text-left px-5 py-4 transition-colors hover:bg-gray-50 ${
                    selected?._id === msg._id ? 'bg-gray-50' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-sm truncate ${!msg.read ? 'font-semibold text-black' : 'font-medium text-gray-600'}`}>
                      {msg.name}
                    </span>
                    {!msg.read && <span className="w-2 h-2 bg-gold rounded-full shrink-0 ml-2" />}
                  </div>
                  <p className="text-xs text-gray-400 truncate">{msg.email}</p>
                  <p className="text-xs text-gray-400 mt-1 truncate">{msg.message}</p>
                  <p className="text-[10px] text-gray-300 mt-1">
                    {new Date(msg.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Message detail */}
        <div className="lg:col-span-3 card p-8">
          {!selected ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-300 py-20">
              <FiMail size={40} className="mb-3" />
              <p className="text-sm">Select a message to view</p>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="font-semibold text-lg">{selected.name}</h2>
                  <p className="text-gray-500 text-sm">{selected.email}</p>
                  <p className="text-gray-300 text-xs mt-1">
                    {new Date(selected.createdAt).toLocaleString('en-GB')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a href={`mailto:${selected.email}`} className="btn-ghost btn flex items-center gap-2 text-xs">
                    <FiExternalLink size={13} /> Reply
                  </a>
                  <button onClick={() => setDeleteId(selected._id)}
                    className="btn p-2 text-red-400 hover:bg-red-50 border border-transparent hover:border-red-100 rounded">
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg p-5 border-l-2 border-gold">
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{selected.message}</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl p-6 w-80 shadow-xl">
            <h3 className="font-semibold mb-2">Delete Message?</h3>
            <p className="text-gray-500 text-sm mb-5">This action cannot be undone.</p>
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
