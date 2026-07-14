import { useEffect, useState, useRef } from 'react'
import { apiFetch, apiUploadImage } from '../utils/api'
import { FiPlus, FiEdit2, FiTrash2, FiUpload, FiX, FiCheck } from 'react-icons/fi'

interface Product {
  _id: string
  name: string
  category: string
  price: number
  image: string
  images: string[]
  description: string
  details: string[]
  badge: string
  inStock: boolean
}

const EMPTY: Omit<Product, '_id'> = {
  name: '', category: 'Dresses', price: 0, image: '',
  images: [], description: '', details: [], badge: '', inStock: true,
}
const CATEGORIES = ['Dresses', 'Jackets', 'Shirts', 'Accessories']
const BADGES = ['', 'Bestseller', 'New']

export default function Products() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState<Omit<Product, '_id'>>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [detailInput, setDetailInput] = useState('')
  const [error, setError] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const load = () => {
    setLoading(true)
    apiFetch('/api/products')
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm(EMPTY); setDetailInput(''); setError(''); setModalOpen(true) }
  const openEdit = (p: Product) => { setEditing(p); setForm({ ...p }); setDetailInput(''); setError(''); setModalOpen(true) }
  const closeModal = () => { setModalOpen(false); setEditing(null) }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await apiUploadImage(file)
      setForm(f => ({ ...f, image: url, images: [url, ...f.images.filter(i => i !== url)] }))
    } catch { setError('Image upload failed.') }
    finally { setUploading(false) }
  }

  const addDetail = () => {
    if (detailInput.trim()) {
      setForm(f => ({ ...f, details: [...f.details, detailInput.trim()] }))
      setDetailInput('')
    }
  }

  const removeDetail = (i: number) => setForm(f => ({ ...f, details: f.details.filter((_, idx) => idx !== i) }))

  const handleSave = async () => {
    if (!form.name || !form.image || !form.price) { setError('Name, price and image are required.'); return }
    setSaving(true); setError('')
    try {
      if (editing) {
        await apiFetch(`/api/products/${editing._id}`, { method: 'PUT', body: JSON.stringify(form) })
      } else {
        await apiFetch('/api/products', { method: 'POST', body: JSON.stringify(form) })
      }
      load(); closeModal()
    } catch (e: any) { setError(e.message) }
    finally { setSaving(false) }
  }

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/products/${id}`, { method: 'DELETE' })
      setProducts(p => p.filter(x => x._id !== id))
    } catch (e: any) { alert(e.message) }
    finally { setDeleteId(null) }
  }

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold">Products</h1>
          <p className="text-gray-500 text-sm mt-1">{products.length} total products</p>
        </div>
        <button onClick={openCreate} className="btn-primary btn flex items-center gap-2">
          <FiPlus size={15} /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="mb-5">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name or category…" className="input max-w-xs" />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['Product', 'Category', 'Price', 'Stock', 'Badge', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i}>
                  {[...Array(6)].map((_, j) => (
                    <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                  ))}
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-gray-400">No products found.</td>
              </tr>
            ) : filtered.map(p => (
              <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={p.image} alt={p.name} className="w-10 h-10 object-cover rounded-lg bg-gray-100 shrink-0" />
                    <span className="font-medium truncate max-w-[180px]">{p.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500">{p.category}</td>
                <td className="px-4 py-3 font-medium">₦{p.price.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${p.inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                    {p.inStock ? 'In Stock' : 'Out of Stock'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {p.badge ? <span className="badge bg-gold/20 text-yellow-800">{p.badge}</span> : <span className="text-gray-300">—</span>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(p)} className="btn-ghost btn p-1.5" title="Edit"><FiEdit2 size={14} /></button>
                    <button onClick={() => setDeleteId(p._id)} className="btn p-1.5 text-red-400 hover:bg-red-50 border border-transparent hover:border-red-100 rounded" title="Delete">
                      <FiTrash2 size={14} />
                    </button>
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
            <h3 className="font-semibold mb-2">Delete Product?</h3>
            <p className="text-gray-500 text-sm mb-5">This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setDeleteId(null)} className="btn-ghost btn">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="btn-danger btn">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Product modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-semibold text-lg">{editing ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-black"><FiX size={20} /></button>
            </div>

            <div className="p-6 grid grid-cols-2 gap-5">
              {/* Image upload */}
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-2">Product Image *</label>
                <div className="flex items-start gap-4">
                  {form.image ? (
                    <div className="relative w-24 h-24 shrink-0">
                      <img src={form.image} alt="preview" className="w-full h-full object-cover rounded-lg" />
                      <button onClick={() => setForm(f => ({ ...f, image: '' }))}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center">
                        <FiX size={10} />
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileRef.current?.click()}
                      className="w-24 h-24 border-2 border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-gold transition-colors shrink-0"
                    >
                      {uploading ? (
                        <div className="w-5 h-5 border-2 border-gold border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <FiUpload size={18} className="text-gray-300 mb-1" />
                          <span className="text-[10px] text-gray-400">Upload</span>
                        </>
                      )}
                    </div>
                  )}
                  <div className="flex-1">
                    <input ref={fileRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    <button onClick={() => fileRef.current?.click()} disabled={uploading}
                      className="btn-ghost btn flex items-center gap-2 text-xs">
                      <FiUpload size={13} /> {uploading ? 'Uploading…' : 'Choose Image'}
                    </button>
                    <p className="text-xs text-gray-400 mt-2">JPG, PNG or WEBP. Uploaded to Cloudinary.</p>
                    {form.image && <p className="text-xs text-green-600 mt-1 flex items-center gap-1"><FiCheck size={11} /> Image ready</p>}
                  </div>
                </div>
              </div>

              {/* Name */}
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1">Name *</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input" placeholder="e.g. Silk Evening Gown" />
              </div>

              {/* Category */}
              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1">Category *</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="input">
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>

              {/* Price */}
              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1">Price (NGN) *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₦</span>
                  <input
                    type="number" min={0} value={form.price}
                    onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))}
                    className="input pl-7" placeholder="0"
                  />
                </div>
              </div>

              {/* Badge */}
              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1">Badge</label>
                <select value={form.badge} onChange={e => setForm(f => ({ ...f, badge: e.target.value }))} className="input">
                  {BADGES.map(b => <option key={b} value={b}>{b || 'None'}</option>)}
                </select>
              </div>

              {/* In Stock */}
              <div className="flex items-center gap-3 pt-5">
                <input type="checkbox" id="inStock" checked={form.inStock}
                  onChange={e => setForm(f => ({ ...f, inStock: e.target.checked }))}
                  className="w-4 h-4 accent-gold" />
                <label htmlFor="inStock" className="text-sm font-medium">In Stock</label>
              </div>

              {/* Description */}
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-1">Description</label>
                <textarea rows={3} value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  className="input resize-none" placeholder="Brief product description…" />
              </div>

              {/* Details */}
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-2">Product Details</label>
                <div className="flex gap-2 mb-2">
                  <input value={detailInput} onChange={e => setDetailInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addDetail())}
                    className="input flex-1" placeholder="e.g. 100% Silk" />
                  <button onClick={addDetail} className="btn-primary btn px-3">Add</button>
                </div>
                {form.details.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.details.map((d, i) => (
                      <span key={i} className="flex items-center gap-1 bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                        {d}
                        <button onClick={() => removeDetail(i)} className="text-gray-400 hover:text-red-500"><FiX size={11} /></button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {error && <p className="col-span-2 text-red-500 text-sm">{error}</p>}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
              <button onClick={closeModal} className="btn-ghost btn">Cancel</button>
              <button onClick={handleSave} disabled={saving || uploading} className="btn-primary btn flex items-center gap-2">
                {saving ? 'Saving…' : (<><FiCheck size={14} /> {editing ? 'Save Changes' : 'Create Product'}</>)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}