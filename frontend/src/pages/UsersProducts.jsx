import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, X, Loader2 } from 'lucide-react';
import axiosInstance from '../services/axiosInstance';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import Pagination from '../components/Pagination';
import Swal from 'sweetalert2';

const EMPTY = { productName: '', productDescription: '', productPrice: '', productCategory: '', productAvailable: true, productImageUrl: '' };

export default function UsersProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [updateId, setUpdateId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProducts = async (pg = 0) => {
    setLoading(true);
    try {
      let url = `/product/allproducts?page=${pg}&size=9`;
      if (sortBy === 'price') url += '&sortBy=productPrice&direction=asc';
      if (sortBy === 'name') url += '&sortBy=productName&direction=asc';
      const res = await axiosInstance.get(url);
      setProducts(res.data.content || []);
      setTotalPages(res.data.totalPages || 1);
      setPage(res.data.number || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(0); }, [sortBy]);

  const openAdd = () => { setForm(EMPTY); setUpdateId(null); setModal(true); };
  const openEdit = (p) => { setForm({ ...p }); setUpdateId(p.productId); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, productPrice: Number(form.productPrice) };
    try {
      if (updateId) {
        await axiosInstance.put(`/product/admin/update/${updateId}`, payload);
        Swal.fire({ icon: 'success', title: 'Updated!', timer: 1500, showConfirmButton: false });
      } else {
        await axiosInstance.post('/product/admin/addproduct', payload);
        Swal.fire({ icon: 'success', title: 'Product Added!', timer: 1500, showConfirmButton: false });
      }
      setModal(false);
      fetchProducts(page);
    } catch {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to save product.', confirmButtonColor: '#D4A373' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: 'Delete Product?', text: 'This action cannot be undone.', icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#ef4444', cancelButtonColor: '#D4A373',
      confirmButtonText: 'Delete',
    }).then(async (result) => {
      if (result.isConfirmed) {
        await axiosInstance.delete(`/product/admin/delete/${id}`);
        Swal.fire({ icon: 'success', title: 'Deleted!', timer: 1200, showConfirmButton: false });
        fetchProducts(page);
      }
    });
  };

  const filtered = products.filter(p =>
    p.productName?.toLowerCase().includes(search.toLowerCase()) ||
    p.productCategory?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#0B132B' }}>Products</h1>
          <p className="text-sm" style={{ color: '#6B7280' }}>{products.length} products found</p>
        </div>
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={openAdd}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
          style={{ background: 'linear-gradient(135deg, #0B132B, #1C2541)' }}>
          <Plus size={18} /> Add Product
        </motion.button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#6B7280' }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm outline-none"
            style={{ borderColor: '#EAE2D6', background: 'white' }}
            onFocus={(e) => e.target.style.borderColor = '#D4A373'}
            onBlur={(e) => e.target.style.borderColor = '#EAE2D6'} />
        </div>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
          className="px-4 py-2.5 rounded-xl border text-sm outline-none"
          style={{ borderColor: '#EAE2D6', background: 'white', color: '#111827' }}>
          <option value="">Sort: Default</option>
          <option value="name">Sort by Name</option>
          <option value="price">Sort by Price</option>
        </select>
      </div>

      {loading ? <Loader /> : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((p) => (
              <motion.div key={p.productId} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <ProductCard product={p} isAdmin onEdit={openEdit} onDelete={handleDelete} />
              </motion.div>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-16" style={{ color: '#6B7280' }}>No products found.</div>
          )}
          <Pagination page={page} totalPages={totalPages} onPageChange={fetchProducts} />
        </>
      )}

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.5)' }}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
              style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.2)' }}>
              <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: '#EAE2D6' }}>
                <h2 className="font-bold text-lg" style={{ color: '#0B132B' }}>
                  {updateId ? 'Edit Product' : 'Add Product'}
                </h2>
                <button onClick={() => setModal(false)} style={{ color: '#6B7280' }}><X size={20} /></button>
              </div>
              <form onSubmit={handleSave} className="p-6 space-y-4">
                {[
                  { label: 'Product Name', key: 'productName', type: 'text' },
                  { label: 'Category', key: 'productCategory', type: 'text' },
                  { label: 'Price (₹)', key: 'productPrice', type: 'number' },
                  { label: 'Image URL', key: 'productImageUrl', type: 'url' },
                ].map(({ label, key, type }) => (
                  <div key={key}>
                    <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>{label}</label>
                    <input type={type} required={key !== 'productImageUrl'} value={form[key]}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none"
                      style={{ borderColor: '#EAE2D6', background: '#F8F5F0' }}
                      onFocus={(e) => e.target.style.borderColor = '#D4A373'}
                      onBlur={(e) => e.target.style.borderColor = '#EAE2D6'} />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>Description</label>
                  <textarea rows={3} value={form.productDescription}
                    onChange={(e) => setForm({ ...form, productDescription: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none resize-none"
                    style={{ borderColor: '#EAE2D6', background: '#F8F5F0' }}
                    onFocus={(e) => e.target.style.borderColor = '#D4A373'}
                    onBlur={(e) => e.target.style.borderColor = '#EAE2D6'} />
                </div>
                <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: '#111827' }}>
                  <input type="checkbox" checked={form.productAvailable}
                    onChange={(e) => setForm({ ...form, productAvailable: e.target.checked })}
                    style={{ accentColor: '#D4A373' }} />
                  Available
                </label>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setModal(false)}
                    className="flex-1 py-2.5 rounded-xl border text-sm font-medium"
                    style={{ borderColor: '#EAE2D6', color: '#6B7280' }}>Cancel</button>
                  <button type="submit" disabled={saving}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2"
                    style={{ background: 'linear-gradient(135deg, #0B132B, #1C2541)' }}>
                    {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : 'Save'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
