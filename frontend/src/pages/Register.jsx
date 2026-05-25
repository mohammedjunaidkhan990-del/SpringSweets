import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import axiosInstance from '../services/axiosInstance';
import Swal from 'sweetalert2';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '', userEmail: '', role: 'USER' });
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.post('/auth/register/request-otp', form);
      setIsOtpSent(true);
      Swal.fire({ icon: 'success', title: 'OTP Sent!', text: 'Check your email for the OTP.', confirmButtonColor: '#D4A373' });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.message || 'Failed to send OTP.', confirmButtonColor: '#D4A373' });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.post(`/auth/register/verify-otp?username=${form.username}&otp=${otp}`);
      Swal.fire({ icon: 'success', title: 'Registered!', text: 'Account created successfully.', confirmButtonColor: '#D4A373' });
      navigate('/login');
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Invalid OTP', text: err.response?.data?.message || 'OTP verification failed.', confirmButtonColor: '#D4A373' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #F8F5F0 0%, #EAE2D6 100%)' }}>
      <div className="absolute top-[-80px] left-[-80px] w-72 h-72 rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, #D4A373, transparent)' }} />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="w-full max-w-md mx-4 bg-white rounded-3xl shadow-2xl overflow-hidden"
        style={{ boxShadow: '0 25px 60px rgba(11,19,43,0.15)' }}>
        <div className="h-2 w-full" style={{ background: 'linear-gradient(90deg, #0B132B, #D4A373)' }} />

        <div className="p-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
              style={{ background: 'linear-gradient(135deg, #0B132B, #1C2541)' }}>
              <span className="text-2xl">🍬</span>
            </div>
            <h1 className="text-2xl font-bold" style={{ color: '#0B132B' }}>Create Account</h1>
            <p className="text-sm mt-1" style={{ color: '#6B7280' }}>Join SpringSweets today</p>
          </div>

          {!isOtpSent ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              {[
                { label: 'Username', key: 'username', type: 'text', placeholder: 'Choose a username' },
                { label: 'Email', key: 'userEmail', type: 'email', placeholder: 'your@email.com' },
              ].map(({ label, key, type, placeholder }) => (
                <div key={key}>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: '#111827' }}>{label}</label>
                  <input type={type} required value={form[key]} placeholder={placeholder}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border text-sm outline-none"
                    style={{ borderColor: '#EAE2D6', background: '#F8F5F0' }}
                    onFocus={(e) => e.target.style.borderColor = '#D4A373'}
                    onBlur={(e) => e.target.style.borderColor = '#EAE2D6'} />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: '#111827' }}>Password</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} required value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Create a password"
                    className="w-full px-4 py-3 pr-12 rounded-xl border text-sm outline-none"
                    style={{ borderColor: '#EAE2D6', background: '#F8F5F0' }}
                    onFocus={(e) => e.target.style.borderColor = '#D4A373'}
                    onBlur={(e) => e.target.style.borderColor = '#EAE2D6'} />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#6B7280' }}>
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={loading}
                className="w-full py-3.5 rounded-xl font-semibold text-white flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #0B132B, #1C2541)' }}>
                {loading ? <><Loader2 size={18} className="animate-spin" /> Sending OTP...</> : 'Send OTP'}
              </motion.button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <p className="text-sm text-center" style={{ color: '#6B7280' }}>
                Enter the OTP sent to <strong>{form.userEmail}</strong>
              </p>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: '#111827' }}>OTP Code</label>
                <input type="text" required value={otp} onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP" maxLength={6}
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none text-center tracking-widest text-lg font-bold"
                  style={{ borderColor: '#EAE2D6', background: '#F8F5F0' }}
                  onFocus={(e) => e.target.style.borderColor = '#D4A373'}
                  onBlur={(e) => e.target.style.borderColor = '#EAE2D6'} />
              </div>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={loading}
                className="w-full py-3.5 rounded-xl font-semibold text-white flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #0B132B, #1C2541)' }}>
                {loading ? <><Loader2 size={18} className="animate-spin" /> Verifying...</> : 'Verify & Register'}
              </motion.button>
              <button type="button" onClick={() => setIsOtpSent(false)}
                className="w-full text-sm text-center hover:underline" style={{ color: '#D4A373' }}>
                ← Back to form
              </button>
            </form>
          )}

          <p className="text-center text-sm mt-6" style={{ color: '#6B7280' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold hover:underline" style={{ color: '#D4A373' }}>Sign In</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
