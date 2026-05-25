import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import axiosInstance from '../services/axiosInstance';
import Loader from '../components/Loader';

export default function AdminBills() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    axiosInstance.get('/orderbill/admin/allbills')
      .then((res) => setBills(res.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = bills.filter((b) =>
    b.username?.toLowerCase().includes(search.toLowerCase()) ||
    b.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B132B' }}>Bills</h1>
        <p className="text-sm" style={{ color: '#6B7280' }}>{bills.length} total bills</p>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#6B7280' }} />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by username or name..."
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
                  {['Bill ID', 'Username', 'Name', 'Address', 'Amount', 'Order ID', 'Date'].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left font-semibold text-xs uppercase tracking-wide"
                      style={{ color: '#6B7280' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((b, i) => (
                  <motion.tr key={b.billId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b hover:bg-gray-50" style={{ borderColor: '#EAE2D6' }}>
                    <td className="px-5 py-4 font-mono text-xs" style={{ color: '#6B7280' }}>#{b.billId}</td>
                    <td className="px-5 py-4 font-medium" style={{ color: '#111827' }}>{b.username}</td>
                    <td className="px-5 py-4" style={{ color: '#6B7280' }}>{b.name}</td>
                    <td className="px-5 py-4 max-w-xs truncate" style={{ color: '#6B7280' }}>{b.shippingAddress}</td>
                    <td className="px-5 py-4 font-semibold" style={{ color: '#D4A373' }}>₹{b.totalAmount}</td>
                    <td className="px-5 py-4 font-mono text-xs" style={{ color: '#6B7280' }}>{b.sweetOrderId}</td>
                    <td className="px-5 py-4 text-xs" style={{ color: '#6B7280' }}>
                      {b.createdDate ? new Date(b.createdDate).toLocaleDateString() : '—'}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12" style={{ color: '#6B7280' }}>No bills found.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
