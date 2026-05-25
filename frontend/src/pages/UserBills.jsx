import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import axiosInstance from '../services/axiosInstance';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';

export default function UserBills() {
  const { email } = useAuth();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get(`/orderbill/user/allbills/${email}`)
      .then((res) => setBills(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B132B' }}>My Bills</h1>
        <p className="text-sm" style={{ color: '#6B7280' }}>{bills.length} orders</p>
      </div>

      {loading ? <Loader /> : (
        <div className="space-y-4">
          {bills.map((b, i) => (
            <motion.div key={b.billId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl p-5"
              style={{ boxShadow: '0 4px 16px rgba(11,19,43,0.07)', border: '1px solid #EAE2D6' }}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs px-2 py-0.5 rounded-lg"
                      style={{ background: '#F8F5F0', color: '#6B7280' }}>#{b.billId}</span>
                    <span className="text-xs" style={{ color: '#6B7280' }}>
                      {b.createdDate ? new Date(b.createdDate).toLocaleDateString() : '—'}
                    </span>
                  </div>
                  <p className="font-semibold text-sm" style={{ color: '#111827' }}>{b.name}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#6B7280' }}>{b.shippingAddress}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold" style={{ color: '#D4A373' }}>₹{b.totalAmount}</p>
                  <p className="text-xs font-mono" style={{ color: '#6B7280' }}>Order: {b.sweetOrderId}</p>
                </div>
              </div>
            </motion.div>
          ))}
          {bills.length === 0 && (
            <div className="text-center py-16" style={{ color: '#6B7280' }}>No bills found.</div>
          )}
        </div>
      )}
    </div>
  );
}
