import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, Tag, Users, Receipt,
  CreditCard, ShoppingCart, Home, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const adminLinks = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/products', icon: Package, label: 'Products' },
  { to: '/admin/categories', icon: Tag, label: 'Categories' },
  { to: '/admin/customers', icon: Users, label: 'Customers' },
  { to: '/admin/bills', icon: Receipt, label: 'Bills' },
  { to: '/admin/payments', icon: CreditCard, label: 'Payments' },
];

const userLinks = [
  { to: '/user/home', icon: Home, label: 'Home' },
  { to: '/user/products', icon: Package, label: 'Products' },
  { to: '/user/cart', icon: ShoppingCart, label: 'My Cart' },
  { to: '/user/payments', icon: CreditCard, label: 'My Payments' },
];

function SidebarContent({ role, links, onClose }) {
  return (
    <>
      {/* Logo */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
            style={{ background: 'rgba(212,163,115,0.2)', border: '1px solid rgba(212,163,115,0.3)' }}>
            🍬
          </div>
          <div>
            <p className="font-bold text-white text-sm">SpringSweets</p>
            <p className="text-xs" style={{ color: '#D4A373' }}>
              {role === 'ADMIN' ? 'Admin Panel' : 'User Portal'}
            </p>
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden text-white/60 hover:text-white">
          <X size={20} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive ? 'text-white' : 'text-white/60 hover:text-white hover:bg-white/5'
              }`
            }
            style={({ isActive }) =>
              isActive
                ? { background: 'rgba(212,163,115,0.15)', color: '#D4A373', borderLeft: '3px solid #D4A373' }
                : {}
            }>
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-6 py-4 border-t border-white/10 shrink-0">
        <p className="text-xs text-white/30 text-center">© 2025 SpringSweets</p>
      </div>
    </>
  );
}

export default function Sidebar({ open, onClose }) {
  const { role } = useAuth();
  const links = role === 'ADMIN' ? adminLinks : userLinks;

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-20 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Desktop sidebar — always visible */}
      <aside
        className="hidden lg:flex lg:flex-col w-64 h-screen shrink-0"
        style={{ background: 'linear-gradient(180deg, #0B132B 0%, #1C2541 100%)' }}>
        <SidebarContent role={role} links={links} onClose={onClose} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed top-0 left-0 h-full w-64 z-30 flex flex-col lg:hidden"
            style={{ background: 'linear-gradient(180deg, #0B132B 0%, #1C2541 100%)' }}>
            <SidebarContent role={role} links={links} onClose={onClose} />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
