import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, X, Loader2 } from 'lucide-react';
import axiosInstance from '../services/axiosInstance';
import Loader from '../components/Loader';
import Swal from 'sweetalert2';

const EMPTY = { categoryName: '', categoryDescription: '' };

export default function AdminCategory() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [updateId, setUpdateId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/category/admin/all');
      setCategories(Array.isArray(res.data) ? res.data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const openAdd = () => { setForm(EMPTY); setUpdateId(null); setModal(true); };
  const openEdit = (c) => { setForm({ categoryName: c.categoryName, categoryDescription: c.categoryDescription }); setUpdateId(c.categoryId); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (updateId) {
        await axiosInstance.put(`/category/admin/update/${updateId}`, form);
        Swal.fire({ icon: 'success', title: 'Updated!', timer: 1500, showConfirmButton: false });
      } else {
        await axiosInstance.post('/category/admin/add', form);
        Swal.fire({ icon: 'success', title: 'Category Added!', timer: 1500, showConfirmButton: false });
      }
      setModal(false);
      fetchCategories();
    } catch {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to save category.', confirmButtonColor: '#D4A373' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: 'Delete Category?', icon: 'warning', showCancelButton: true,
      confirmButtonColor: '#ef4444', cancelButtonColor: '#D4A373', confirmButtonText: 'Delete',
    }).then(async (result) => {
      if (result.isConfirmed) {
        await axiosInstance.delete(`/category/admin/delete/${id}`);
        Swal.fire({ icon: 'success', title: 'Deleted!', timer: 1200, showConfirmButton: false });
        fetchCategories();
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#0B132B' }}>Categories</h1>
          <p className="text-sm" style={{ color: '#6B7280' }}>{categories.length} categories</p>
        </div>
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={openAdd}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
          style={{ background: 'linear-gradient(135deg, #0B132B, #1C2541)' }}>
          <Plus size={18} /> Add Category
        </motion.button>
      </div>

      {loading ? <Loader /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {categories.map((c) => (
            <motion.div key={c.categoryId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-5 flex items-start justify-between"
              style={{ boxShadow: '0 4px 16px rgba(11,19,43,0.07)', border: '1px solid #EAE2D6' }}>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">🏷️</span>
                  <h3 className="font-semibold text-sm" style={{ color: '#111827' }}>{c.categoryName}</h3>
                </div>
                <p className="text-xs line-clamp-2" style={{ color: '#6B7280' }}>{c.categoryDescription}</p>
              </div>
              <div className="flex gap-2 ml-3 shrink-0">
                <button onClick={() => openEdit(c)} className="p-2 rounded-lg hover:bg-gray-100" style={{ color: '#0B132B' }}>
                  <Pencil size={15} />
                </button>
                <button onClick={() => handleDelete(c.categoryId)} className="p-2 rounded-lg hover:bg-red-50" style={{ color: '#ef4444' }}>
                  <Trash2 size={15} />
                </button>
              </div>
            </motion.div>
          ))}
          {categories.length === 0 && (
            <div className="col-span-3 text-center py-16" style={{ color: '#6B7280' }}>No categories found.</div>
          )}
        </div>
      )}

      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.5)' }}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl w-full max-w-md"
              style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.2)' }}>
              <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: '#EAE2D6' }}>
                <h2 className="font-bold text-lg" style={{ color: '#0B132B' }}>
                  {updateId ? 'Edit Category' : 'Add Category'}
                </h2>
                <button onClick={() => setModal(false)} style={{ color: '#6B7280' }}><X size={20} /></button>
              </div>
              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>Category Name</label>
                  <input required value={form.categoryName} onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none"
                    style={{ borderColor: '#EAE2D6', background: '#F8F5F0' }}
                    onFocus={(e) => e.target.style.borderColor = '#D4A373'}
                    onBlur={(e) => e.target.style.borderColor = '#EAE2D6'} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>Description</label>
                  <textarea rows={3} value={form.categoryDescription}
                    onChange={(e) => setForm({ ...form, categoryDescription: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none resize-none"
                    style={{ borderColor: '#EAE2D6', background: '#F8F5F0' }}
                    onFocus={(e) => e.target.style.borderColor = '#D4A373'}
                    onBlur={(e) => e.target.style.borderColor = '#EAE2D6'} />
                </div>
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
