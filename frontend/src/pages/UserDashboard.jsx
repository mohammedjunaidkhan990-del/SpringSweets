import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Package } from 'lucide-react';
import axiosInstance from '../services/axiosInstance';
import Loader from '../components/Loader';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

export default function UserDashboard() {
  const { email } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get('/category/all-with-products')
      .then((res) => setCategories(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleAddToCart = async (product) => {
    try {
      await axiosInstance.post(`/cart/user/add/${email}/${encodeURIComponent(product.productName)}?quantity=1`);
      Swal.fire({ icon: 'success', title: 'Added to Cart!', text: `${product.productName} added.`, timer: 1500, showConfirmButton: false });
    } catch {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Could not add to cart.', confirmButtonColor: '#D4A373' });
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-8 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0B132B 0%, #1C2541 100%)' }}>
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #D4A373, transparent)', transform: 'translate(30%, -30%)' }} />
        <h1 className="text-2xl font-bold mb-1">Welcome back, <span style={{ color: '#D4A373' }}>{email}</span> 👋</h1>
        <p className="text-white/70 text-sm">Explore our premium collection of Indian sweets</p>
        <div className="flex items-center gap-4 mt-4">
          <div className="flex items-center gap-2 text-sm">
            <Package size={16} style={{ color: '#D4A373' }} />
            <span className="text-white/80">{categories.reduce((a, c) => a + (c.products?.length || 0), 0)} Products</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <ShoppingCart size={16} style={{ color: '#D4A373' }} />
            <span className="text-white/80">{categories.length} Categories</span>
          </div>
        </div>
      </motion.div>

      {/* Categories with products */}
      {categories.map((cat, ci) => (
        <motion.div key={cat.categoryId} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: ci * 0.1 }}>
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-lg font-bold" style={{ color: '#0B132B' }}>{cat.categoryName}</h2>
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-medium"
              style={{ background: 'rgba(212,163,115,0.15)', color: '#D4A373' }}>
              {cat.products?.length || 0} items
            </span>
          </div>
          {cat.categoryDescription && (
            <p className="text-sm mb-4" style={{ color: '#6B7280' }}>{cat.categoryDescription}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {(cat.products || []).map((p) => (
              <motion.div key={p.productId} whileHover={{ y: -4 }} transition={{ duration: 0.2 }}
                className="bg-white rounded-2xl overflow-hidden"
                style={{ boxShadow: '0 4px 16px rgba(11,19,43,0.07)', border: '1px solid #EAE2D6' }}>
                {p.productImageUrl && (
                  <div className="h-40 overflow-hidden">
                    <img src={p.productImageUrl} alt={p.productName} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-4">
                  <h3 className="font-semibold text-sm mb-1" style={{ color: '#111827' }}>{p.productName}</h3>
                  <p className="text-xs mb-3 line-clamp-2" style={{ color: '#6B7280' }}>{p.productDescription}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold" style={{ color: '#D4A373' }}>₹{p.productPrice}</span>
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => handleAddToCart(p)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                      style={{ background: 'linear-gradient(135deg, #0B132B, #1C2541)' }}>
                      <ShoppingCart size={13} /> Add
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ))}

      {categories.length === 0 && (
        <div className="text-center py-16" style={{ color: '#6B7280' }}>No products available.</div>
      )}
    </div>
  );
}
