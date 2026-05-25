import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';

export default function Login() {
  const { login, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(role === 'ADMIN' ? '/admin/dashboard' : '/user/home', { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.username, form.password);
      Swal.fire({
        icon: 'success',
        title: 'Welcome back! 🎉',
        text: 'Login successful. Redirecting...',
        timer: 1500,
        showConfirmButton: false,
        timerProgressBar: true,
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Login Failed',
        text: err.response?.data?.message || 'Invalid credentials. Please try again.',
        confirmButtonColor: '#D4A373',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #F8F5F0 0%, #EAE2D6 100%)' }}>

      {/* Decorative blobs */}
      <div className="absolute top-[-80px] left-[-80px] w-72 h-72 rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, #D4A373, transparent)' }} />
      <div className="absolute bottom-[-60px] right-[-60px] w-96 h-96 rounded-full opacity-15"
        style={{ background: 'radial-gradient(circle, #0B132B, transparent)' }} />
      <div className="absolute top-1/2 right-10 w-40 h-40 rounded-full opacity-10"
        style={{ background: 'radial-gradient(circle, #D4A373, transparent)' }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md mx-4 bg-white rounded-3xl shadow-2xl overflow-hidden"
        style={{ boxShadow: '0 25px 60px rgba(11,19,43,0.15)' }}>

        {/* Header strip */}
        <div className="h-2 w-full" style={{ background: 'linear-gradient(90deg, #0B132B, #D4A373)' }} />

        <div className="p-10">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
              style={{ background: 'linear-gradient(135deg, #0B132B, #1C2541)' }}>
              <span className="text-2xl">🍬</span>
            </div>
            <h1 className="text-2xl font-bold" style={{ color: '#0B132B' }}>SpringSweets</h1>
            <p className="text-sm mt-1" style={{ color: '#6B7280' }}>Premium Indian Sweets Dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#111827' }}>
                Email / Username
              </label>
              <input
                type="text"
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Enter your email"
                className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                style={{ borderColor: '#EAE2D6', background: '#F8F5F0', color: '#111827' }}
                onFocus={(e) => e.target.style.borderColor = '#D4A373'}
                onBlur={(e) => e.target.style.borderColor = '#EAE2D6'}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#111827' }}>
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 pr-12 rounded-xl border text-sm outline-none transition-all"
                  style={{ borderColor: '#EAE2D6', background: '#F8F5F0', color: '#111827' }}
                  onFocus={(e) => e.target.style.borderColor = '#D4A373'}
                  onBlur={(e) => e.target.style.borderColor = '#EAE2D6'}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                  style={{ color: '#6B7280' }}>
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer" style={{ color: '#6B7280' }}>
                <input type="checkbox" className="rounded" style={{ accentColor: '#D4A373' }} />
                Remember me
              </label>
              <Link to="/forgot-password" className="font-medium hover:underline" style={{ color: '#D4A373' }}>
                Forgot password?
              </Link>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all"
              style={{ background: loading ? '#6B7280' : 'linear-gradient(135deg, #0B132B, #1C2541)', cursor: loading ? 'not-allowed' : 'pointer' }}>
              {loading ? <><Loader2 size={18} className="animate-spin" /> Signing in...</> : 'Sign In'}
            </motion.button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: '#6B7280' }}>
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold hover:underline" style={{ color: '#D4A373' }}>
              Register
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
