import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Minus,
  PackageCheck,
  Plus,
  ReceiptText,
  ShoppingBag,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import {
  fetchFirestoreTransactions,
  saveOrderToFirestore,
  saveTransactionToFirestore,
} from '../lib/firebase';
import type {
  CartItem,
  OrderReceipt,
  PaymentPreference,
  TransactionRecord,
} from '../types/store';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  initialTab?: 'bag' | 'track';
  onClose: () => void;
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onClearCart: () => void;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  items,
  initialTab = 'bag',
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<'bag' | 'checkout' | 'receipt' | 'track'>(initialTab);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  // Checkout Form
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentPreference>('upi');

  // Order & Transaction Tracker
  const [lookupId, setLookupId] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [trackedOrder, setTrackedOrder] = useState<OrderReceipt | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<TransactionRecord[]>([]);
  const [txnFilter, setTxnFilter] = useState<'all' | 'prepaid' | 'cod'>('all');
  const [copiedTxnId, setCopiedTxnId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(initialTab);
      setError(null);
      Promise.all([
        fetch('/api/transactions').then((r) => (r.ok ? r.json() : { transactions: [] })),
        fetchFirestoreTransactions(),
      ])
        .then(([apiRes, fsTx]) => {
          const apiList: TransactionRecord[] = Array.isArray(apiRes?.transactions)
            ? apiRes.transactions
            : [];
          const seen = new Set(apiList.map((t) => t.transactionId));
          setRecentTransactions([...apiList, ...fsTx.filter((t) => !seen.has(t.transactionId))]);
        })
        .catch(() => {
          // ignore
        });
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
  }, [isOpen, onClose]);

  const copyTransactionId = (id: string) => {
    if (!id) return;
    navigator.clipboard?.writeText(id).catch(() => {
      // ignore clipboard fallback error
    });
    setCopiedTxnId(id);
    window.setTimeout(() => setCopiedTxnId((prev) => (prev === id ? null : prev)), 1500);
  };

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const isCod = paymentMethod === 'cod';
  const prepaidDiscount = isCod ? 0 : Math.round(subtotal * 0.05);
  const netSubtotal = subtotal - prepaidDiscount;
  const shippingFee = subtotal === 0 ? 0 : netSubtotal >= 499 ? 0 : 49;
  const finalTotal = netSubtotal + shippingFee;
  const freeShippingRemaining = Math.max(0, 499 - netSubtotal);

  const filteredTransactions = recentTransactions.filter((txn) => {
    if (txnFilter === 'cod') return txn.paymentMethod === 'cod';
    if (txnFilter === 'prepaid') return txn.paymentMethod !== 'cod';
    return true;
  });
  const totalTransactionsAmount = filteredTransactions.reduce((sum, t) => sum + t.amount, 0);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          email,
          address,
          city,
          state: stateName,
          pincode,
          paymentMethod,
          items: items.map((i) => ({
            productId: i.productId,
            size: i.size,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not confirm order.');
      }
      await saveOrderToFirestore(data.order);
      if (data.transaction) {
        await saveTransactionToFirestore(data.transaction);
        setRecentTransactions((prev) => [data.transaction, ...prev]);
      }
      setReceipt(data.order);
      onClearCart();
      setStep('receipt');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit order right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const lookupReference = async (refId: string) => {
    const clean = refId.trim();
    if (!clean) return;
    setLookupLoading(true);
    setLookupError(null);
    setTrackedOrder(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Order or transaction not found.');
      }
      setTrackedOrder(data.order);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Order lookup failed.');
    } finally {
      setLookupLoading(false);
    }
  };

  const handleLookupOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    await lookupReference(lookupId);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#0D0D0D]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag and Checkout"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md h-full bg-[#F5F2EA] border-l border-[#E2DACA] flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
        {/* Drawer Header */}
        <div className="px-6 py-4 bg-[#FFFFFF] border-b border-[#E2DACA] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to shopping bag"
                className="p-1.5 text-[#0D0D0D] hover:bg-[#EDE6D6] rounded-sm cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-serif-display text-xl text-[#0D0D0D] font-medium">
              {step === 'bag'
                ? `Your bag (${items.reduce((s, i) => s + i.quantity, 0)})`
                : step === 'checkout'
                ? 'Shipping & Payment'
                : step === 'track'
                ? 'Orders & Transactions'
                : 'Order & Transaction'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {step !== 'track' && (
              <button
                type="button"
                onClick={() => setStep('track')}
                className="text-xs font-medium text-[#88663D] hover:text-[#0D0D0D] cursor-pointer whitespace-nowrap"
              >
                Transactions
              </button>
            )}
            {step === 'track' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="text-xs font-medium text-[#88663D] hover:text-[#0D0D0D] cursor-pointer whitespace-nowrap"
              >
                Back to bag
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close bag drawer"
              className="w-9 h-9 flex items-center justify-center text-[#0D0D0D] hover:bg-[#EDE6D6] rounded-sm cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3-Step Progress Stepper for Bag -> Payment -> Receipt */}
        {step !== 'track' && (
          <div className="px-6 py-2.5 bg-[#F5F2EA] border-b border-[#E2DACA] grid grid-cols-3 gap-2 text-[11px]">
            {[
              { id: 'bag', label: '1. Bag' },
              { id: 'checkout', label: '2. Payment' },
              { id: 'receipt', label: '3. Receipt' },
            ].map((s, idx) => {
              const currentIdx = step === 'bag' ? 0 : step === 'checkout' ? 1 : 2;
              const isCompletedOrActive = idx <= currentIdx;
              const isCurrent = idx === currentIdx;
              return (
                <div key={s.id} className="space-y-1">
                  <span
                    className={`block text-center font-medium transition-colors ${
                      isCurrent
                        ? 'text-[#0D0D0D]'
                        : isCompletedOrActive
                        ? 'text-[#88663D]'
                        : 'text-[#6B6257]/60'
                    }`}
                  >
                    {s.label}
                  </span>
                  <div className="h-0.5 bg-[#E2DACA] overflow-hidden rounded-full">
                    <motion.div
                      initial={false}
                      animate={{ scaleX: isCompletedOrActive ? 1 : 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full bg-[#88663D] origin-left"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
          {step === 'bag' && (
            <motion.div
              key="drawer-step-bag"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {items.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag className="w-10 h-10 text-[#88663D] mx-auto mb-3 opacity-80" />
                  <h3 className="font-serif-display text-xl text-[#0D0D0D]">Your bag is empty</h3>
                  <p className="mt-2 text-sm text-[#6B6257] max-w-xs mx-auto">
                    Explore our Pedana Kalamkari suit sets, Anarkali gowns, and cotton kurta dresses.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-6 py-2.5 bg-[#0D0D0D] text-[#F5F2EA] text-xs font-medium rounded-sm hover:bg-[#88663D] transition-colors cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-3 bg-[#EDE6D6] border border-[#E2DACA] rounded-sm text-xs text-[#0D0D0D]">
                    {freeShippingRemaining === 0 ? (
                      <span className="text-[#157246] font-medium">
                        Complimentary shipping across India unlocked on this order.
                      </span>
                    ) : (
                      <span>
                        Add{' '}
                        <strong className="tabular-nums">
                          ₹{freeShippingRemaining.toLocaleString('en-IN')}
                        </strong>{' '}
                        more for complimentary shipping across India.
                      </span>
                    )}
                  </div>

                  <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div
                      layout
                      key={`${item.productId}-${item.size}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 16 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="flex gap-4 p-3.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-20 h-24 object-cover bg-[#EDE6D6] rounded-sm shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.1em] text-[#6B6257]">
                            {item.categoryLabel} · {item.size}
                          </p>
                          <h4 className="mt-0.5 text-sm font-medium text-[#0D0D0D] line-clamp-2">
                            {item.name}
                          </h4>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center border border-[#E2DACA] rounded-sm">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.productId, item.size, -1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center text-[#0D0D0D] hover:bg-[#EDE6D6] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.productId, item.size, 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center text-[#0D0D0D] hover:bg-[#EDE6D6] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-sm font-semibold text-[#0D0D0D] tabular-nums">
                              ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.productId, item.size)}
                              aria-label={`Remove ${item.name}`}
                              className="text-[#6B6257] hover:text-[#BE2817] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}

          {step === 'checkout' && (
            <motion.form
              key="drawer-step-checkout"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              id="ms-checkout-form"
              onSubmit={handlePlaceOrder}
              className="space-y-4"
            >
              {error && (
                <div className="p-3 bg-[#BE2817]/10 border border-[#BE2817]/30 rounded-sm text-xs text-[#BE2817]">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#0D0D0D] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ananya Rao"
                  className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#0D0D0D] mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98480 12345"
                    className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#0D0D0D] mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#0D0D0D] mb-1">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat, building, street, landmark"
                  className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#0D0D0D] mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Vijayawada"
                    className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#0D0D0D] mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="Andhra Pradesh"
                    className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#0D0D0D] mb-1">PIN Code</label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="521366"
                    className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm tabular-nums focus:outline-none focus:border-[#88663D]"
                  />
                </div>
              </div>

              {/* Payment Terms */}
              <div className="pt-2">
                <span className="block text-xs font-medium text-[#0D0D0D] mb-2">
                  Payment Channel
                </span>
                <div className="grid grid-cols-1 gap-2.5">
                  <motion.label
                    whileTap={{ scale: 0.99 }}
                    className={`p-3 border rounded-sm cursor-pointer flex items-start gap-3 transition-colors ${
                      paymentMethod === 'upi' || paymentMethod === 'prepaid'
                        ? 'bg-[#FFFFFF] border-[#88663D]'
                        : 'bg-[#FFFFFF]/60 border-[#E2DACA] hover:border-[#88663D]/60'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'upi' || paymentMethod === 'prepaid'}
                      onChange={() => setPaymentMethod('upi')}
                      className="mt-1 accent-[#88663D]"
                    />
                    <Smartphone className="w-4 h-4 text-[#88663D] mt-0.5 shrink-0" />
                    <div className="text-xs">
                      <p className="font-medium text-[#0D0D0D]">
                        UPI Instant Pay (GPay / PhonePe / Paytm) · 5% Off
                      </p>
                      <p className="text-[#6B6257] mt-0.5">
                        Instant settlement with priority dispatch from Pedana.
                      </p>
                    </div>
                  </motion.label>

                  <motion.label
                    whileTap={{ scale: 0.99 }}
                    className={`p-3 border rounded-sm cursor-pointer flex items-start gap-3 transition-colors ${
                      paymentMethod === 'card'
                        ? 'bg-[#FFFFFF] border-[#88663D]'
                        : 'bg-[#FFFFFF]/60 border-[#E2DACA] hover:border-[#88663D]/60'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="mt-1 accent-[#88663D]"
                    />
                    <CreditCard className="w-4 h-4 text-[#88663D] mt-0.5 shrink-0" />
                    <div className="text-xs">
                      <p className="font-medium text-[#0D0D0D]">
                        Card / NetBanking (Visa / Mastercard / RuPay) · 5% Off
                      </p>
                      <p className="text-[#6B6257] mt-0.5">
                        Encrypted checkout receipt with 5% prepaid privilege applied.
                      </p>
                    </div>
                  </motion.label>

                  <motion.label
                    whileTap={{ scale: 0.99 }}
                    className={`p-3 border rounded-sm cursor-pointer flex items-start gap-3 transition-colors ${
                      paymentMethod === 'cod'
                        ? 'bg-[#FFFFFF] border-[#88663D]'
                        : 'bg-[#FFFFFF]/60 border-[#E2DACA] hover:border-[#88663D]/60'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="mt-1 accent-[#88663D]"
                    />
                    <Banknote className="w-4 h-4 text-[#88663D] mt-0.5 shrink-0" />
                    <div className="text-xs">
                      <p className="font-medium text-[#0D0D0D]">Cash on Delivery (COD)</p>
                      <p className="text-[#6B6257] mt-0.5">
                        Pay ₹{finalTotal.toLocaleString('en-IN')} at your doorstep upon delivery.
                      </p>
                    </div>
                  </motion.label>
                </div>
              </div>
            </motion.form>
          )}

          {step === 'receipt' && receipt && (
            <motion.div
              key="drawer-step-receipt"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              <div className="p-5 bg-[#FFFFFF] border border-[#157246]/35 rounded-sm">
                <div className="flex items-center gap-2 text-[#157246] font-medium text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Order #{receipt.orderId} Confirmed</span>
                </div>
                <p className="mt-2 text-xs text-[#6B6257]">{receipt.status}</p>
                <p className="mt-1 text-xs text-[#0D0D0D]">
                  Estimated delivery: <strong>{receipt.estimatedDelivery}</strong>
                </p>
              </div>

              {receipt.transactionId && (
                <div className="p-4 bg-[#1A130C] text-[#F5F2EA] rounded-sm space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[#CBA361] font-medium">
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>
                        {receipt.paymentChannelLabel || receipt.paymentMethod.toUpperCase()}
                      </span>
                    </span>
                    <span className="text-[#F6E2A8] font-medium">{receipt.paymentStatus}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#EDE6D6]/85">
                    <span>Transaction ID</span>
                    <button
                      type="button"
                      onClick={() => copyTransactionId(receipt.transactionId || '')}
                      className="inline-flex items-center gap-1.5 tabular-nums font-medium hover:text-[#CBA361] cursor-pointer"
                    >
                      <span>{receipt.transactionId}</span>
                      {copiedTxnId === receipt.transactionId ? (
                        <Check className="w-3 h-3 text-[#CBA361]" />
                      ) : (
                        <Copy className="w-3 h-3 opacity-70" />
                      )}
                    </button>
                  </div>
                  {receipt.paymentReference && (
                    <div className="flex justify-between text-[#EDE6D6]/85">
                      <span>Payment Reference</span>
                      <span className="tabular-nums">{receipt.paymentReference}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="p-5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm space-y-3 text-xs">
                <h3 className="font-serif-display text-base text-[#0D0D0D] font-medium">
                  Receipt Summary
                </h3>
                <div className="space-y-2 border-b border-[#E2DACA] pb-3">
                  {receipt.items.map((item) => (
                    <div
                      key={`${item.productId}-${item.size}`}
                      className="flex justify-between gap-2 text-[#0D0D0D]"
                    >
                      <span>
                        {item.name} ({item.size}) × {item.quantity}
                      </span>
                      <span className="tabular-nums font-medium shrink-0">
                        ₹{item.lineTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-[#6B6257]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">₹{receipt.subtotal.toLocaleString('en-IN')}</span>
                </div>
                {receipt.discount > 0 && (
                  <div className="flex justify-between text-[#157246]">
                    <span>Prepaid 5% privilege</span>
                    <span className="tabular-nums">
                      -₹{receipt.discount.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#6B6257]">
                  <span>Shipping</span>
                  <span className="tabular-nums">
                    {receipt.shippingFee === 0 ? 'Free' : `₹${receipt.shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-[#0D0D0D] pt-2 border-t border-[#E2DACA]">
                  <span>Total ({receipt.paymentMethod === 'cod' ? 'COD' : 'Prepaid'})</span>
                  <span className="tabular-nums">₹{receipt.total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="p-4 bg-[#EDE6D6] rounded-sm text-xs text-[#0D0D0D] space-y-1">
                <p className="font-medium">Delivering to {receipt.customerName}</p>
                <p className="text-[#6B6257]">{receipt.shippingAddress}</p>
                <p className="text-[#6B6257]">{receipt.phone}</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setLookupId(receipt.transactionId || receipt.orderId);
                  setTrackedOrder(receipt);
                  setStep('track');
                }}
                className="w-full py-2.5 border border-[#0D0D0D] text-[#0D0D0D] text-xs font-medium rounded-sm hover:bg-[#0D0D0D] hover:text-[#F5F2EA] transition-colors cursor-pointer"
              >
                View in Orders & Transactions Ledger
              </button>
            </motion.div>
          )}

          {step === 'track' && (
            <motion.div
              key="drawer-step-track"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              <p className="text-sm text-[#6B6257]">
                Enter your order or transaction ID (for example, <strong>MS-1042</strong> or{' '}
                <strong>TXN-...</strong>) to inspect dispatch status and payment receipt.
              </p>

              <form onSubmit={handleLookupOrder} className="flex gap-2">
                <input
                  type="text"
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  placeholder="MS-1042 or TXN-..."
                  className="flex-1 px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
                />
                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="px-5 py-2.5 bg-[#0D0D0D] text-[#F5F2EA] text-xs font-medium rounded-sm hover:bg-[#88663D] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {lookupLoading ? 'Checking...' : 'Check'}
                </button>
              </form>

              {lookupError && (
                <div className="p-3 bg-[#BE2817]/10 border border-[#BE2817]/30 rounded-sm text-xs text-[#BE2817]">
                  {lookupError}
                </div>
              )}

              {trackedOrder && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="p-5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[#157246] font-medium text-sm">
                      <PackageCheck className="w-4 h-4" />
                      <span>Order #{trackedOrder.orderId}</span>
                    </div>
                    {trackedOrder.paymentStatus && (
                      <span className="text-[11px] font-medium text-[#88663D]">
                        {trackedOrder.paymentStatus}
                      </span>
                    )}
                  </div>
                  <p className="text-[#0D0D0D] font-medium">{trackedOrder.status}</p>
                  {trackedOrder.transactionId && (
                    <div className="flex items-center justify-between text-[#88663D] tabular-nums">
                      <span>
                        {trackedOrder.transactionId} ·{' '}
                        {trackedOrder.paymentChannelLabel || trackedOrder.paymentMethod.toUpperCase()}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyTransactionId(trackedOrder.transactionId || '')}
                        className="inline-flex items-center gap-1 hover:text-[#0D0D0D] cursor-pointer"
                      >
                        {copiedTxnId === trackedOrder.transactionId ? (
                          <Check className="w-3 h-3 text-[#157246]" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  )}
                  <p className="text-[#6B6257]">
                    Recipient: {trackedOrder.customerName} ({trackedOrder.shippingAddress})
                  </p>
                  <p className="text-[#0D0D0D] font-semibold tabular-nums pt-1 border-t border-[#E2DACA]/70">
                    Total: ₹{trackedOrder.total.toLocaleString('en-IN')} · Est.{' '}
                    {trackedOrder.estimatedDelivery}
                  </p>
                </motion.div>
              )}

              <div className="pt-3 border-t border-[#E2DACA] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#88663D]">
                    <ReceiptText className="w-3.5 h-3.5" />
                    <span>Transactions Ledger</span>
                  </div>
                  {filteredTransactions.length > 0 && (
                    <span className="text-[11px] text-[#6B6257] tabular-nums">
                      {filteredTransactions.length} · ₹
                      {totalTransactionsAmount.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 p-1 bg-[#EDE6D6] rounded-sm w-fit">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'prepaid', label: 'UPI / Card' },
                      { id: 'cod', label: 'COD' },
                    ] as const
                  ).map((f) => {
                    const active = txnFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setTxnFilter(f.id)}
                        className={`relative px-2.5 py-1 text-[11px] font-medium rounded-sm cursor-pointer transition-colors ${
                          active ? 'text-[#0D0D0D]' : 'text-[#6B6257] hover:text-[#0D0D0D]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="drawer-txn-filter"
                            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute inset-0 bg-[#FFFFFF] rounded-sm shadow-xs"
                          />
                        )}
                        <span className="relative z-10">{f.label}</span>
                      </button>
                    );
                  })}
                </div>

                {filteredTransactions.length === 0 ? (
                  <p className="text-xs text-[#6B6257] py-2">
                    Confirmed orders and UPI, Card, or COD transactions appear here automatically.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {filteredTransactions.slice(0, 8).map((txn) => (
                      <motion.button
                        key={txn.transactionId}
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.99 }}
                        type="button"
                        onClick={() => {
                          setLookupId(txn.orderId);
                          lookupReference(txn.orderId);
                        }}
                        className="w-full text-left p-3 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm hover:border-[#88663D] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#0D0D0D] truncate tabular-nums">
                            {txn.transactionId} · {txn.orderId}
                          </p>
                          <p className="text-[11px] text-[#6B6257] truncate">
                            {txn.customerName} ·{' '}
                            {txn.paymentChannelLabel || txn.paymentMethod.toUpperCase()} · Ref{' '}
                            {txn.referenceCode}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs font-semibold text-[#0D0D0D] tabular-nums">
                            ₹{txn.amount.toLocaleString('en-IN')}
                          </p>
                          <p className="text-[11px] text-[#157246] font-medium">{txn.status}</p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </div>

        {/* Drawer Footer for Bag & Checkout */}
        {(step === 'bag' || step === 'checkout') && items.length > 0 && (
          <div className="p-6 bg-[#FFFFFF] border-t border-[#E2DACA] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#6B6257]">
                <span>Subtotal</span>
                <span className="tabular-nums">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {step === 'checkout' && prepaidDiscount > 0 && (
                <div className="flex justify-between text-[#157246]">
                  <span>Prepaid 5% privilege</span>
                  <span className="tabular-nums">-₹{prepaidDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6B6257]">
                <span>Shipping across India</span>
                <span className="tabular-nums">
                  {shippingFee === 0 ? 'Free' : `₹${shippingFee}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#0D0D0D] pt-2 border-t border-[#E2DACA]">
                <span>Total</span>
                <span className="tabular-nums">
                  ₹{(step === 'checkout' ? finalTotal : subtotal + (subtotal >= 499 ? 0 : 49)).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 bg-[#0D0D0D] text-[#F5F2EA] text-xs sm:text-sm font-medium rounded-sm hover:bg-[#88663D] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            ) : (
              <button
                type="submit"
                form="ms-checkout-form"
                disabled={submitting}
                className="w-full py-3.5 bg-[#0D0D0D] text-[#F5F2EA] text-xs sm:text-sm font-medium rounded-sm hover:bg-[#88663D] transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting
                  ? 'Confirming Order...'
                  : `Confirm Order · ₹${finalTotal.toLocaleString('en-IN')}`}
              </button>
            )}
          </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
