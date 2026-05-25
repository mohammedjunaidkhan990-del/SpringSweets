import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import axiosInstance from '../services/axiosInstance';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';

const statusColor = { SUCCESS: '#10b981', PENDING: '#f59e0b', FAILED: '#ef4444' };

export default function UserPayments() {
  const { email } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get(`/payment/user/allpayments/${email}`)
      .then((res) => setPayments(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B132B' }}>My Payments</h1>
        <p className="text-sm" style={{ color: '#6B7280' }}>{payments.length} transactions</p>
      </div>

      {loading ? <Loader /> : (
        <div className="space-y-3">
          {payments.map((p, i) => (
            <motion.div key={p.paymentId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl p-5 flex items-center justify-between"
              style={{ boxShadow: '0 4px 16px rgba(11,19,43,0.07)', border: '1px solid #EAE2D6' }}>
              <div>
                <p className="font-mono text-xs mb-1" style={{ color: '#6B7280' }}>#{p.paymentId}</p>
                <p className="text-sm font-medium" style={{ color: '#111827' }}>{p.username}</p>
              </div>
              <div className="text-right flex items-center gap-4">
                <p className="font-bold text-lg" style={{ color: '#D4A373' }}>₹{p.amount}</p>
                <span className="px-3 py-1 rounded-lg text-xs font-semibold text-white"
                  style={{ background: statusColor[p.status] || '#6B7280' }}>
                  {p.status}
                </span>
              </div>
            </motion.div>
          ))}
          {payments.length === 0 && (
            <div className="text-center py-16" style={{ color: '#6B7280' }}>No payments found.</div>
          )}
        </div>
      )}
    </div>
  );
}
