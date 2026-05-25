import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import axiosInstance from '../services/axiosInstance';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import Pagination from '../components/Pagination';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

export default function UserProducts() {
  const { email } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('');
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

  const handleAddToCart = async (product) => {
    try {
      await axiosInstance.post(`/cart/user/add/${email}/${encodeURIComponent(product.productName)}?quantity=1`);
      Swal.fire({ icon: 'success', title: 'Added!', text: `${product.productName} added to cart.`, timer: 1500, showConfirmButton: false });
    } catch {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Could not add to cart.', confirmButtonColor: '#D4A373' });
    }
  };

  const filtered = products.filter((p) =>
    p.productName?.toLowerCase().includes(search.toLowerCase()) ||
    p.productCategory?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B132B' }}>All Products</h1>
        <p className="text-sm" style={{ color: '#6B7280' }}>Browse our premium sweet collection</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#6B7280' }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search sweets..."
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
                <ProductCard product={p} onAddToCart={handleAddToCart} />
              </motion.div>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-16" style={{ color: '#6B7280' }}>No products found.</div>
          )}
          <Pagination page={page} totalPages={totalPages} onPageChange={fetchProducts} />
        </>
      )}
    </div>
  );
}
