import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import axiosInstance from '../services/axiosInstance';
import Loader from '../components/Loader';

const statusColor = { SUCCESS: '#10b981', PENDING: '#f59e0b', FAILED: '#ef4444' };

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get('/payment/admin/getallpayement')
      .then((res) => setPayments(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B132B' }}>Payments</h1>
        <p className="text-sm" style={{ color: '#6B7280' }}>{payments.length} total payments</p>
      </div>

      {loading ? <Loader /> : (
        <div className="bg-white rounded-2xl overflow-hidden"
          style={{ boxShadow: '0 4px 16px rgba(11,19,43,0.07)', border: '1px solid #EAE2D6' }}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: '#F8F5F0', borderBottom: '1px solid #EAE2D6' }}>
                  {['Payment ID', 'Username', 'Amount', 'Status'].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left font-semibold text-xs uppercase tracking-wide"
                      style={{ color: '#6B7280' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payments.map((p, i) => (
                  <motion.tr key={p.paymentId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b hover:bg-gray-50" style={{ borderColor: '#EAE2D6' }}>
                    <td className="px-5 py-4 font-mono text-xs" style={{ color: '#6B7280' }}>#{p.paymentId}</td>
                    <td className="px-5 py-4 font-medium" style={{ color: '#111827' }}>{p.username}</td>
                    <td className="px-5 py-4 font-semibold" style={{ color: '#D4A373' }}>₹{p.amount}</td>
                    <td className="px-5 py-4">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-semibold text-white"
                        style={{ background: statusColor[p.status] || '#6B7280' }}>
                        {p.status}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {payments.length === 0 && (
              <div className="text-center py-12" style={{ color: '#6B7280' }}>No payments found.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
