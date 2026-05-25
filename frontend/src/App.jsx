import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

import Login from './pages/Login';
import Register from './pages/Register';

import AdminDashboard from './pages/AdminDashboard';
import UsersProducts from './pages/UsersProducts';
import AdminCategory from './pages/AdminCategory';
import AdminCustomers from './pages/AdminCustomers';
import AdminBills from './pages/AdminBills';
import AdminPayments from './pages/AdminPayments';

import UserDashboard from './pages/UserDashboard';
import UserProducts from './pages/UserProducts';
import Cart from './pages/Cart';
import MyBills from './pages/MyBills';
import UserPayments from './pages/UserPayments';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin routes */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRole="ADMIN">
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<UsersProducts />} />
          <Route path="categories" element={<AdminCategory />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="bills" element={<AdminBills />} />
          <Route path="payments" element={<AdminPayments />} />
        </Route>

        {/* User routes */}
        <Route path="/user" element={
          <ProtectedRoute allowedRole="USER">
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<UserDashboard />} />
          <Route path="products" element={<UserProducts />} />
          <Route path="cart" element={<Cart />} />
          <Route path="mybills" element={<MyBills />} />
          <Route path="payments" element={<UserPayments />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}
