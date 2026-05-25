import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingBag, X, Loader2 } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import axiosInstance from '../services/axiosInstance';
import Loader from '../components/Loader';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

const stripePromise = loadStripe('pk_test_51RXh2zFMgAygdZsYrStGYxeDjHi2r7wPmcFOJyWyOofknKdJ8gqIxxpOotVSTgeJ8bBG70XDhonJphak2Luwnyx000rWv74TLz');

// ─── Stripe Card Form ────────────────────────────────────────────────────────
function CardCheckoutForm({ clientSecret, customerName, email, onSuccess, onFailure }) {
  const stripe = useStripe();
  const elements = useElements();
  const [cardComplete, setCardComplete] = useState(false);
  const [cardError, setCardError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    const cardElement = elements.getElement(CardElement);
    if (!cardElement || !cardComplete) {
      setCardError('Please complete your card details.');
      return;
    }
    setCardError('');
    setSubmitting(true);
    const result = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement,
        billing_details: {
          name: customerName?.trim() || undefined,
          email: email?.trim() || undefined,
        },
      },
    });
    if (result.error) {
      Swal.fire({ icon: 'error', title: 'Payment Failed', text: result.error.message, confirmButtonColor: '#D4A373' });
      setSubmitting(false);
      onFailure?.();
      return;
    }
    if (result.paymentIntent?.status === 'succeeded') {
      onSuccess(result.paymentIntent.id);
    }
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 rounded-xl border" style={{ borderColor: '#EAE2D6', background: '#F8F5F0' }}>
        <CardElement
          options={{
            hidePostalCode: true,
            style: {
              base: { fontSize: '15px', color: '#111827', fontFamily: 'Inter, sans-serif', '::placeholder': { color: '#9CA3AF' } },
              invalid: { color: '#ef4444' },
            },
          }}
          onChange={(e) => {
            setCardComplete(e.complete);
            setCardError(e.error?.message || '');
          }}
        />
      </div>
      {cardError && <p className="text-xs" style={{ color: '#ef4444' }}>{cardError}</p>}
      <button
        type="submit"
        disabled={!stripe || !cardComplete || submitting}
        className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-50"
        style={{ background: 'linear-gradient(135deg, #0B132B, #1C2541)' }}>
        {submitting ? <><Loader2 size={16} className="animate-spin" /> Processing...</> : 'Pay Now'}
      </button>
    </form>
  );
}

// ─── Validation helpers ──────────────────────────────────────────────────────
const normalizePhone = (v) => v.replace(/[^\d]/g, '');
const validators = {
  customerName: (v) => {
    const t = v.trim();
    if (!t) return 'Name is required';
    if (t.length < 2) return 'Name must be at least 2 characters';
    if (!/^[A-Za-z\s.']+$/.test(t)) return 'Name can only contain letters, spaces, dot, apostrophe';
    return '';
  },
  email: (v) => {
    if (!v.trim()) return 'Email is required';
    if (!/^\S+@\S+\.\S+$/.test(v.trim())) return 'Enter a valid email address';
    return '';
  },
  phone: (v) => {
    const d = normalizePhone(v).slice(-10);
    if (!d) return 'Phone is required';
    if (!/^\d{10}$/.test(d)) return 'Phone must be 10 digits';
    return '';
  },
  shippingAddress: (v) => {
    const t = v.trim();
    if (!t) return 'Shipping address is required';
    if (t.length < 10) return 'Address must be at least 10 characters';
    return '';
  },
};

const EMPTY_FORM = { customerName: '', email: '', phone: '', shippingAddress: '' };

// ─── Cart Page ───────────────────────────────────────────────────────────────
export default function Cart() {
  const { email: userEmail } = useAuth();
  const username = sessionStorage.getItem('email');

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [clientSecret, setClientSecret] = useState(null);
  const [paymentDone, setPaymentDone] = useState(false);
  const [paymentFailed, setPaymentFailed] = useState(false);
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState(EMPTY_FORM);
  const [touched, setTouched] = useState({ customerName: false, email: false, phone: false, shippingAddress: false });
  const [saving, setSaving] = useState(false);

  const fetchCart = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get(`/cart/user/${username}`);
      setCart(data);
    } catch {
      setCart({ items: [] });
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const updateQty = async (productName, newQty) => {
    if (newQty < 1) return;
    await axiosInstance.put(`/cart/user/update/${username}/${encodeURIComponent(productName)}?quantity=${newQty}`, {});
    fetchCart();
  };

  const removeItem = async (productName) => {
    const result = await Swal.fire({
      title: 'Remove item?', icon: 'warning', showCancelButton: true,
      confirmButtonColor: '#ef4444', cancelButtonColor: '#D4A373', confirmButtonText: 'Remove',
    });
    if (!result.isConfirmed) return;
    await axiosInstance.delete(`/cart/user/remove/${username}/${encodeURIComponent(productName)}`);
    fetchCart();
    Swal.fire({ icon: 'success', title: 'Removed!', timer: 1200, showConfirmButton: false });
  };

  const handleFieldChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (touched[name]) setErrors((prev) => ({ ...prev, [name]: validators[name](value) }));
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validators[name](form[name]) }));
  };

  const isFormValid = Object.keys(validators).every((k) => !validators[k](form[k]));

  const submitCustomerDetails = async () => {
    const newTouched = { customerName: true, email: true, phone: true, shippingAddress: true };
    const newErrors = Object.fromEntries(Object.keys(validators).map((k) => [k, validators[k](form[k])]));
    setTouched(newTouched);
    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) {
      Swal.fire({ icon: 'warning', title: 'Fix errors', text: 'Please fix the highlighted fields.', confirmButtonColor: '#D4A373' });
      return;
    }
    setSaving(true);
    try {
      const phone = normalizePhone(form.phone).slice(-10);
      await axiosInstance.post(`/customers/user/add/${username}`, {
        username,
        name: form.customerName.trim(),
        email: form.email.trim(),
        phone,
        shippingAddress: form.shippingAddress.trim(),
      });
      Swal.fire({ icon: 'success', title: 'Details saved!', timer: 1200, showConfirmButton: false });
      setShowCustomerForm(false);
      const { data } = await axiosInstance.post(`/payment/user/${username}`, {});
      setClientSecret(data.clientSecret);
      setPaymentFailed(false);
    } catch {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to save details or initiate payment.', confirmButtonColor: '#D4A373' });
    } finally {
      setSaving(false);
    }
  };

  const handlePaymentSuccess = async (paymentIntentId) => {
    try {
      await axiosInstance.put(`/payment/update-status/${paymentIntentId}`, {});
      setPaymentDone(true);
      setCart(null);
      setClientSecret(null);
      Swal.fire({ icon: 'success', title: 'Order Placed! 🎉', text: 'Your payment was successful.', confirmButtonColor: '#D4A373' });
    } catch {
      Swal.fire({ icon: 'warning', title: 'Payment Received', text: 'Status update failed. Contact support.', confirmButtonColor: '#D4A373' });
    }
  };

  const items = cart?.items || [];
  let total = items.reduce((sum, i) => sum + i.productPrice * i.quantity, 0);
  let discount = total > 1500 ? 20 : total > 1000 ? 15 : total > 700 ? 10 : total > 500 ? 5 : 0;
  const discountedTotal = total * ((100 - discount) / 100);

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B132B' }}>My Cart</h1>
        <p className="text-sm" style={{ color: '#6B7280' }}>{items.length} items</p>
      </div>

      {paymentDone ? (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="text-center py-20 bg-white rounded-2xl"
          style={{ border: '1px solid #EAE2D6' }}>
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="text-xl font-bold mb-2" style={{ color: '#0B132B' }}>Payment Successful!</h2>
          <p style={{ color: '#6B7280' }}>Your order has been placed successfully.</p>
        </motion.div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <ShoppingBag size={48} className="mx-auto mb-4" style={{ color: '#EAE2D6' }} />
          <p className="font-medium" style={{ color: '#6B7280' }}>Your cart is empty</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => (
              <motion.div key={item.id || item.productName} layout
                className="bg-white rounded-2xl p-4 flex items-center gap-4"
                style={{ boxShadow: '0 4px 16px rgba(11,19,43,0.07)', border: '1px solid #EAE2D6' }}>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm" style={{ color: '#111827' }}>{item.productName}</h3>
                  <p className="text-sm font-bold mt-0.5" style={{ color: '#D4A373' }}>₹{item.productPrice}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQty(item.productName, item.quantity - 1)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center border"
                    style={{ borderColor: '#EAE2D6', color: '#0B132B' }}>
                    <Minus size={13} />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold" style={{ color: '#111827' }}>{item.quantity}</span>
                  <button onClick={() => updateQty(item.productName, item.quantity + 1)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center border"
                    style={{ borderColor: '#EAE2D6', color: '#0B132B' }}>
                    <Plus size={13} />
                  </button>
                </div>
                <p className="font-bold text-sm w-20 text-right" style={{ color: '#111827' }}>
                  ₹{(item.productPrice * item.quantity).toFixed(2)}
                </p>
                <button onClick={() => removeItem(item.productName)}
                  className="p-2 rounded-lg hover:bg-red-50" style={{ color: '#ef4444' }}>
                  <Trash2 size={15} />
                </button>
              </motion.div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-2xl p-6 h-fit"
            style={{ boxShadow: '0 4px 16px rgba(11,19,43,0.07)', border: '1px solid #EAE2D6' }}>
            <h2 className="font-bold mb-4" style={{ color: '#0B132B' }}>Order Summary</h2>
            <div className="space-y-2 mb-3">
              {items.map((item) => (
                <div key={item.productName} className="flex justify-between text-sm">
                  <span style={{ color: '#6B7280' }}>{item.productName} × {item.quantity}</span>
                  <span style={{ color: '#111827' }}>₹{(item.productPrice * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm mb-2">
                <span style={{ color: '#10b981' }}>Discount ({discount}%)</span>
                <span style={{ color: '#10b981' }}>-₹{(total - discountedTotal).toFixed(2)}</span>
              </div>
            )}
            <div className="border-t pt-3 flex justify-between font-bold" style={{ borderColor: '#EAE2D6' }}>
              <span style={{ color: '#0B132B' }}>Total</span>
              <span style={{ color: '#D4A373' }}>₹{discountedTotal.toFixed(2)}</span>
            </div>
            {!clientSecret && !paymentFailed && (
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => { setShowCustomerForm(true); setForm(EMPTY_FORM); setTouched({ customerName: false, email: false, phone: false, shippingAddress: false }); setErrors(EMPTY_FORM); }}
                className="w-full mt-5 py-3 rounded-xl font-semibold text-white"
                style={{ background: 'linear-gradient(135deg, #0B132B, #1C2541)' }}>
                Pay Now
              </motion.button>
            )}
            {paymentFailed && (
              <button onClick={() => { setClientSecret(null); setPaymentFailed(false); setShowCustomerForm(true); }}
                className="w-full mt-5 py-3 rounded-xl font-semibold text-white"
                style={{ background: '#ef4444' }}>
                Retry Payment
              </button>
            )}
          </div>
        </div>
      )}

      {/* Customer Details Modal */}
      <AnimatePresence>
        {showCustomerForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.5)' }}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
              style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.2)' }}>
              <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: '#EAE2D6' }}>
                <h2 className="font-bold text-lg" style={{ color: '#0B132B' }}>Delivery Details</h2>
                <button onClick={() => setShowCustomerForm(false)} style={{ color: '#6B7280' }}><X size={20} /></button>
              </div>
              <div className="p-6 space-y-4">
                {[
                  { label: 'Full Name', key: 'customerName', type: 'text', placeholder: 'John Doe' },
                  { label: 'Email', key: 'email', type: 'email', placeholder: 'you@email.com' },
                  { label: 'Phone', key: 'phone', type: 'tel', placeholder: '10-digit number' },
                ].map(({ label, key, type, placeholder }) => (
                  <div key={key}>
                    <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>{label}</label>
                    <input type={type} value={form[key]} placeholder={placeholder}
                      onChange={(e) => handleFieldChange(key, e.target.value)}
                      onBlur={() => handleBlur(key)}
                      className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none"
                      style={{ borderColor: errors[key] && touched[key] ? '#ef4444' : '#EAE2D6', background: '#F8F5F0' }}
                      onFocus={(e) => e.target.style.borderColor = '#D4A373'} />
                    {touched[key] && errors[key] && (
                      <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errors[key]}</p>
                    )}
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: '#111827' }}>Shipping Address</label>
                  <textarea rows={3} value={form.shippingAddress} placeholder="Full delivery address (min 10 chars)"
                    onChange={(e) => handleFieldChange('shippingAddress', e.target.value)}
                    onBlur={() => handleBlur('shippingAddress')}
                    className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none resize-none"
                    style={{ borderColor: errors.shippingAddress && touched.shippingAddress ? '#ef4444' : '#EAE2D6', background: '#F8F5F0' }}
                    onFocus={(e) => e.target.style.borderColor = '#D4A373'} />
                  {touched.shippingAddress && errors.shippingAddress && (
                    <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errors.shippingAddress}</p>
                  )}
                </div>
                <div className="flex justify-between text-sm font-semibold pt-1">
                  <span style={{ color: '#0B132B' }}>Total to pay</span>
                  <span style={{ color: '#D4A373' }}>₹{discountedTotal.toFixed(2)}</span>
                </div>
                <button onClick={submitCustomerDetails} disabled={saving || !isFormValid}
                  className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #0B132B, #1C2541)' }}>
                  {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : 'Proceed to Payment →'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stripe Payment Modal */}
      <AnimatePresence>
        {clientSecret && !paymentDone && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.5)' }}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl w-full max-w-md"
              style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.2)' }}>
              <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: '#EAE2D6' }}>
                <h2 className="font-bold text-lg" style={{ color: '#0B132B' }}>🔒 Secure Payment</h2>
                <button onClick={() => setClientSecret(null)} style={{ color: '#6B7280' }}><X size={20} /></button>
              </div>
              <div className="p-6 space-y-4">
                {/* Read-only customer info */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Name', value: form.customerName },
                    { label: 'Email', value: form.email },
                    { label: 'Phone', value: normalizePhone(form.phone).slice(-10) },
                  ].map(({ label, value }) => (
                    <div key={label} className="p-3 rounded-xl" style={{ background: '#F8F5F0' }}>
                      <p className="text-xs mb-0.5" style={{ color: '#6B7280' }}>{label}</p>
                      <p className="text-sm font-medium truncate" style={{ color: '#111827' }}>{value}</p>
                    </div>
                  ))}
                  <div className="p-3 rounded-xl" style={{ background: 'rgba(212,163,115,0.1)' }}>
                    <p className="text-xs mb-0.5" style={{ color: '#6B7280' }}>Amount</p>
                    <p className="text-sm font-bold" style={{ color: '#D4A373' }}>₹{discountedTotal.toFixed(2)}</p>
                  </div>
                </div>
                {/* Stripe CardElement */}
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <CardCheckoutForm
                    clientSecret={clientSecret}
                    customerName={form.customerName}
                    email={form.email}
                    onSuccess={handlePaymentSuccess}
                    onFailure={() => setPaymentFailed(true)}
                  />
                </Elements>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
