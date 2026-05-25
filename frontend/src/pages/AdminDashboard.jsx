import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Users, Receipt, CreditCard, TrendingUp, ShoppingBag } from 'lucide-react';
import axiosInstance from '../services/axiosInstance';
import Loader from '../components/Loader';

const StatCard = ({ icon: Icon, label, value, color, delay }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
    className="bg-white rounded-2xl p-6 flex items-center gap-4"
    style={{ boxShadow: '0 4px 16px rgba(11,19,43,0.07)', border: '1px solid #EAE2D6' }}>
    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: color + '20' }}>
      <Icon size={22} style={{ color }} />
    </div>
    <div>
      <p className="text-2xl font-bold" style={{ color: '#111827' }}>{value}</p>
      <p className="text-sm" style={{ color: '#6B7280' }}>{label}</p>
    </div>
  </motion.div>
);

export default function AdminDashboard() {
  const [stats, setStats] = useState({ products: 0, customers: 0, bills: 0, payments: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [products, customers, bills, payments] = await Promise.allSettled([
          axiosInstance.get('/product/allproducts?size=1'),
          axiosInstance.get('/customers/admin/all'),
          axiosInstance.get('/orderbill/admin/allbills'),
          axiosInstance.get('/payment/admin/getallpayement'),
        ]);
        setStats({
          products: products.value?.data?.totalElements || products.value?.data?.content?.length || 0,
          customers: Array.isArray(customers.value?.data) ? customers.value.data.length : 0,
          bills: Array.isArray(bills.value?.data) ? bills.value.data.length : 0,
          payments: Array.isArray(payments.value?.data) ? payments.value.data.length : 0,
        });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <Loader />;

  const cards = [
    { icon: Package, label: 'Total Products', value: stats.products, color: '#D4A373', delay: 0 },
    { icon: Users, label: 'Customers', value: stats.customers, color: '#0B132B', delay: 0.1 },
    { icon: Receipt, label: 'Total Bills', value: stats.bills, color: '#10b981', delay: 0.2 },
    { icon: CreditCard, label: 'Payments', value: stats.payments, color: '#6366f1', delay: 0.3 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B132B' }}>Admin Dashboard</h1>
        <p className="text-sm mt-1" style={{ color: '#6B7280' }}>Overview of your SpringSweets store</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c) => <StatCard key={c.label} {...c} />)}
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl p-6"
        style={{ boxShadow: '0 4px 16px rgba(11,19,43,0.07)', border: '1px solid #EAE2D6' }}>
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp size={20} style={{ color: '#D4A373' }} />
          <h2 className="font-semibold" style={{ color: '#0B132B' }}>Quick Actions</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Add Product', href: '/admin/products', icon: '📦' },
            { label: 'Add Category', href: '/admin/categories', icon: '🏷️' },
            { label: 'View Customers', href: '/admin/customers', icon: '👥' },
            { label: 'View Bills', href: '/admin/bills', icon: '🧾' },
          ].map(({ label, href, icon }) => (
            <a key={label} href={href}
              className="flex flex-col items-center gap-2 p-4 rounded-xl text-center transition-all hover:scale-105"
              style={{ background: '#F8F5F0', border: '1px solid #EAE2D6' }}>
              <span className="text-2xl">{icon}</span>
              <span className="text-xs font-medium" style={{ color: '#0B132B' }}>{label}</span>
            </a>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
