import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Trash2, ArrowUpDown } from 'lucide-react';
import axiosInstance from '../services/axiosInstance';
import Loader from '../components/Loader';
import Swal from 'sweetalert2';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchCustomers = async (url = '/customers/admin/all') => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(url);
      setCustomers(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCustomers(); }, []);

  const handleDelete = (id) => {
    Swal.fire({
      title: 'Delete Customer?', icon: 'warning', showCancelButton: true,
      confirmButtonColor: '#ef4444', cancelButtonColor: '#D4A373', confirmButtonText: 'Delete',
    }).then(async (result) => {
      if (result.isConfirmed) {
        await axiosInstance.delete(`/customers/admin/delete/${id}`);
        setCustomers((prev) => prev.filter((c) => c.id !== id));
        Swal.fire({ icon: 'success', title: 'Deleted!', timer: 1200, showConfirmButton: false });
      }
    });
  };

  const filtered = customers.filter((c) =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.username?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#0B132B' }}>Customers</h1>
          <p className="text-sm" style={{ color: '#6B7280' }}>{customers.length} registered customers</p>
        </div>
        <button onClick={() => fetchCustomers('/customers/admin/sortbyname')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium"
          style={{ borderColor: '#EAE2D6', color: '#0B132B', background: 'white' }}>
          <ArrowUpDown size={16} /> Sort by Name
        </button>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#6B7280' }} />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm outline-none"
          style={{ borderColor: '#EAE2D6', background: 'white' }}
          onFocus={(e) => e.target.style.borderColor = '#D4A373'}
          onBlur={(e) => e.target.style.borderColor = '#EAE2D6'} />
      </div>

      {loading ? <Loader /> : (
        <div className="bg-white rounded-2xl overflow-hidden"
          style={{ boxShadow: '0 4px 16px rgba(11,19,43,0.07)', border: '1px solid #EAE2D6' }}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: '#F8F5F0', borderBottom: '1px solid #EAE2D6' }}>
                  {['#', 'Name', 'Username', 'Shipping Address', 'Action'].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left font-semibold text-xs uppercase tracking-wide"
                      style={{ color: '#6B7280' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, i) => (
                  <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b hover:bg-gray-50 transition-colors" style={{ borderColor: '#EAE2D6' }}>
                    <td className="px-5 py-4 font-medium" style={{ color: '#6B7280' }}>{i + 1}</td>
                    <td className="px-5 py-4 font-medium" style={{ color: '#111827' }}>{c.name}</td>
                    <td className="px-5 py-4" style={{ color: '#6B7280' }}>{c.username}</td>
                    <td className="px-5 py-4 max-w-xs truncate" style={{ color: '#6B7280' }}>{c.shippingAddress}</td>
                    <td className="px-5 py-4">
                      <button onClick={() => handleDelete(c.id)}
                        className="p-2 rounded-lg hover:bg-red-50 transition-colors" style={{ color: '#ef4444' }}>
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12" style={{ color: '#6B7280' }}>No customers found.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
