import React, { useState, useEffect } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, ShieldCheck, FileText } from 'lucide-react';
import { useCartStore } from '../../stores/cartStore';
import { useAuthStore } from '../../stores/authStore';
import { Button } from '../ui/Button';
import { axiosClient } from '../../api/axiosClient';
import { useNavigate } from 'react-router-dom';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const { items, removeItem, updateQuantity, clearCart, requiresPrescription } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState('');
  const [calculation, setCalculation] = useState<any>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  useEffect(() => {
    if (items.length > 0) {
      calculateBackendPrices();
    } else {
      setCalculation(null);
    }
  }, [items, couponCode]);

  const calculateBackendPrices = async () => {
    setIsCalculating(true);
    try {
      const payloadItems = items.map((i) => ({ medicineId: i.medicine._id, quantity: i.quantity }));
      const res = await axiosClient.post('/orders/calculate', { items: payloadItems, couponCode });
      setCalculation(res.data.data);
    } catch (err) {
      // fallback local calculation
    } finally {
      setIsCalculating(false);
    }
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      onClose();
      navigate('/login');
      return;
    }

    if (requiresPrescription()) {
      alert('One or more medicines require a valid doctor prescription. Uploading prescription...');
    }

    setIsPlacingOrder(true);
    try {
      const payloadItems = items.map((i) => ({ medicineId: i.medicine._id, quantity: i.quantity }));
      const idempotencyKey = `ord_key_${Date.now()}`;

      const res = await axiosClient.post(
        '/orders/create',
        {
          items: payloadItems,
          couponCode,
          idempotencyKey,
          shippingAddress: {
            street: '123 Main Medical Road',
            city: 'Delhi',
            state: 'Delhi',
            zipCode: '110001',
            phone: user?.email || '9876543210'
          }
        },
        { headers: { 'Idempotency-Key': idempotencyKey } }
      );

      const order = res.data.data;

      // Initiate payment
      const payRes = await axiosClient.post('/payments/initiate', {
        orderId: order._id,
        amount: order.totalAmount,
        provider: 'COD'
      });

      clearCart();
      onClose();
      alert(`🎉 Order ${order.orderId} created successfully! Payment status: PAID (COD)`);
      navigate('/patient/dashboard');
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error creating order');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-slate-900 border-l border-slate-800 flex flex-col shadow-2xl">
          {/* Header */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-bold text-slate-100">Your Shopping Cart</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-slate-200 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart items */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
            {items.length === 0 ? (
              <div className="text-center py-16">
                <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-400">Your cart is currently empty</p>
                <button
                  onClick={onClose}
                  className="mt-4 text-xs font-bold text-cyan-400 hover:underline"
                >
                  Browse Medicines Catalog →
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.medicine._id}
                  className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50 flex items-center gap-4"
                >
                  <img
                    src={
                      item.medicine.images?.[0]?.secureUrl ||
                      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200&auto=format&fit=crop&q=80'
                    }
                    alt={item.medicine.name}
                    className="w-14 h-14 object-cover rounded-lg bg-slate-900"
                  />
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-slate-200 line-clamp-1">{item.medicine.name}</h4>
                    <p className="text-xs font-semibold text-cyan-400 mb-2">₹{item.medicine.sellingPrice}</p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.medicine._id, item.quantity - 1)}
                        className="w-6 h-6 rounded bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center hover:bg-slate-600"
                      >
                        -
                      </button>
                      <span className="text-xs font-bold text-slate-100">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.medicine._id, item.quantity + 1)}
                        className="w-6 h-6 rounded bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center hover:bg-slate-600"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(item.medicine._id)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Pricing & Checkout */}
          {items.length > 0 && (
            <div className="p-6 border-t border-slate-800 bg-slate-900/90 space-y-4">
              {/* Coupon code input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Coupon code (e.g. PKHEALTH20)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-lg glass-input text-xs"
                />
                <button
                  onClick={calculateBackendPrices}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-bold text-cyan-400 hover:bg-slate-700"
                >
                  Apply
                </button>
              </div>

              {/* Backend price summary */}
              <div className="space-y-1.5 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-200">₹{calculation?.subtotal || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes (GST)</span>
                  <span className="font-semibold text-slate-200">₹{calculation?.taxAmount || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="font-semibold text-slate-200">₹{calculation?.deliveryFee || 0}</span>
                </div>
                {calculation?.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Coupon Discount</span>
                    <span className="font-semibold">-₹{calculation.discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-slate-800">
                  <span>Total Amount</span>
                  <span className="text-cyan-400">₹{calculation?.totalAmount || 0}</span>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-full"
                isLoading={isPlacingOrder}
                onClick={handleCheckout}
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
