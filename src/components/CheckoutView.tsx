import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { KENYA_COUNTIES, PaymentMethod } from '../types';
import {
  calculateShippingKes,
  formatKes,
  generateMpesaReference,
} from '../utils/format';
import { ProductImage } from './ProductImage';

export function CheckoutView() {
  const {
    user,
    signInWithGoogle,
    userProfile,
    cart,
    cartSubtotalKes,
    navigateTo,
    placeOrder,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [county, setCounty] = useState('Nairobi');
  const [deliveryAddress, setDeliveryAddress] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mpesa');
  const [mpesaNumber, setMpesaNumber] = useState('');
  const [mpesaPromptSent, setMpesaPromptSent] = useState(false);

  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    trackingCode: string;
    paymentMethod: PaymentMethod;
    paymentReference: string;
    totalKes: number;
    county: string;
  } | null>(null);

  useEffect(() => {
    if (userProfile) {
      setCustomerName((prev) => prev || userProfile.fullName);
      setCustomerEmail((prev) => prev || userProfile.email);
      setCustomerPhone((prev) => prev || userProfile.phone);
      setCounty(userProfile.county || 'Nairobi');
      setDeliveryAddress((prev) => prev || userProfile.deliveryAddress);
      setMpesaNumber((prev) => prev || userProfile.phone);
    } else if (user) {
      setCustomerName((prev) => prev || user.displayName || '');
      setCustomerEmail((prev) => prev || user.email || '');
    }
  }, [user, userProfile]);

  const shippingKes = calculateShippingKes(cartSubtotalKes, county);
  const totalKes = cartSubtotalKes + shippingKes;

  if (confirmedOrder) {
    return (
      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-2xl p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-3 text-[var(--kpp-accent)]">
            <CheckCircle2 className="w-7 h-7 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider">Order Confirmed</p>
              <h1 className="font-display text-2xl sm:text-3xl font-normal text-[var(--kpp-text)]">
                Thank you for shopping with Kipepeo
              </h1>
            </div>
          </div>

          <p className="text-sm text-[var(--kpp-text-secondary)] leading-relaxed">
            Your order is now queued at our Nairobi dispatch hub for delivery to{' '}
            <span className="font-medium text-[var(--kpp-text)]">{confirmedOrder.county}</span>.
          </p>

          <div className="bg-[var(--kpp-bg)] border border-[var(--kpp-border)] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm tabular-nums">
            <div>
              <p className="text-xs text-[var(--kpp-muted)] uppercase tracking-wider">Tracking Code</p>
              <p className="font-mono font-medium text-[var(--kpp-text)] mt-1">
                {confirmedOrder.trackingCode}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--kpp-muted)] uppercase tracking-wider">Amount Paid</p>
              <p className="font-semibold text-[var(--kpp-text)] mt-1">
                {formatKes(confirmedOrder.totalKes)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--kpp-muted)] uppercase tracking-wider">Payment Method</p>
              <p className="font-medium text-[var(--kpp-text)] mt-1">
                {confirmedOrder.paymentMethod === 'mpesa' ? 'Safaricom M-Pesa' : 'Card Payment'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--kpp-muted)] uppercase tracking-wider">Receipt Reference</p>
              <p className="font-mono text-[var(--kpp-text)] mt-1">
                {confirmedOrder.paymentReference}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                navigateTo('track', { trackingCode: confirmedOrder.trackingCode })
              }
              className="px-5 py-3 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] transition-colors cursor-pointer"
            >
              Track Live Status
            </button>
            <button
              type="button"
              onClick={() => navigateTo('shop', { category: 'All' })}
              className="px-5 py-3 text-sm font-medium border border-[var(--kpp-border-strong)] text-[var(--kpp-text)] rounded-lg hover:bg-[var(--kpp-surface-alt)] transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className="max-w-xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-normal text-[var(--kpp-text)]">
          Your bag is empty
        </h1>
        <p className="text-sm text-[var(--kpp-text-secondary)]">
          Add items from the Kipepeo catalog before checking out.
        </p>
        <button
          type="button"
          onClick={() => navigateTo('shop', { category: 'All' })}
          className="px-5 py-2.5 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] transition-colors cursor-pointer"
        >
          Browse Products
        </button>
      </section>
    );
  }

  const handleCardNumberChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const groups = digits.match(/.{1,4}/g);
    setCardNumber(groups ? groups.join(' ') : '');
  };

  const handleExpiryChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  const validateForm = (): string | null => {
    if (customerName.trim().length < 2) return 'Please enter your full name.';
    if (!customerEmail.includes('@')) return 'Please enter a valid email address.';
    if (customerPhone.trim().length < 9) return 'Please enter a valid Kenyan phone number.';
    if (deliveryAddress.trim().length < 4)
      return 'Please provide your street, estate, or delivery landmark.';

    if (paymentMethod === 'mpesa') {
      const cleaned = mpesaNumber.replace(/\s+/g, '');
      if (cleaned.length < 9) return 'Please enter a valid Safaricom M-Pesa number.';
    } else {
      const digits = cardNumber.replace(/\s+/g, '');
      if (cardName.trim().length < 2) return 'Please enter the cardholder name.';
      if (digits.length < 13) return 'Please enter a valid 16-digit card number.';
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) return 'Please enter card expiry as MM/YY.';
      if (cardCvc.trim().length < 3) return 'Please enter a valid 3 or 4 digit CVC.';
    }
    return null;
  };

  const handleSendMpesaPrompt = () => {
    setErrorMsg(null);
    const cleaned = mpesaNumber.replace(/\s+/g, '');
    if (cleaned.length < 9) {
      setErrorMsg('Enter a valid M-Pesa mobile number (e.g. 0712 345 678).');
      return;
    }
    setMpesaPromptSent(true);
    showToast(`STK Push prompt sent to ${mpesaNumber}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user) {
      setErrorMsg('Please sign in with Google below so we can tie your order to your account.');
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    if (paymentMethod === 'mpesa' && !mpesaPromptSent) {
      handleSendMpesaPrompt();
      return;
    }

    setSubmitting(true);
    try {
      const paymentReference =
        paymentMethod === 'mpesa'
          ? generateMpesaReference()
          : `CARD-${cardNumber.replace(/\s+/g, '').slice(-4)}`;

      const result = await placeOrder({
        customerName,
        customerEmail,
        customerPhone,
        county,
        deliveryAddress,
        paymentMethod,
        paymentReference,
        subtotalKes: cartSubtotalKes,
        shippingKes,
        totalKes,
      });

      setConfirmedOrder({
        orderId: result.orderId,
        trackingCode: result.trackingCode,
        paymentMethod,
        paymentReference,
        totalKes,
        county,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-[var(--kpp-bg)] border border-[var(--kpp-border-strong)] rounded-lg text-[var(--kpp-text)] placeholder:text-[var(--kpp-muted)] focus:outline-none focus:border-[var(--kpp-accent)]';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <button
        type="button"
        onClick={() => navigateTo('shop', { category: 'All' })}
        className="inline-flex items-center gap-2 text-xs font-medium text-[var(--kpp-text-secondary)] hover:text-[var(--kpp-text)] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Store</span>
      </button>

      <h1 className="font-display text-3xl sm:text-4xl font-normal text-[var(--kpp-text)] mb-8">
        Checkout
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8">
          {!user && (
            <div className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[var(--kpp-text)]">
                  Sign in to complete your order
                </p>
                <p className="text-xs text-[var(--kpp-muted)] mt-0.5">
                  Keep your order receipt, tracking updates, and delivery history in your account.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="px-4 py-2.5 text-xs font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Continue with Google
              </button>
            </div>
          )}

          <div className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-xl font-normal text-[var(--kpp-text)]">
              1. Delivery Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Amina Wanjiku"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="amina@example.co.ke"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1.5">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+254 712 345 678"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1.5">
                  County / Town
                </label>
                <select
                  value={county}
                  onChange={(e) => setCounty(e.target.value)}
                  className={`${inputClass} cursor-pointer`}
                >
                  {KENYA_COUNTIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1.5">
                Estate, Street &amp; Delivery Landmark
              </label>
              <input
                type="text"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Kilimani, Argwings Kodhek Rd, near Yaya Centre, Apt 4B"
                className={inputClass}
              />
            </div>
          </div>

          <div className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-xl font-normal text-[var(--kpp-text)]">
              2. Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('mpesa');
                  setErrorMsg(null);
                }}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer flex items-start gap-3 ${
                  paymentMethod === 'mpesa'
                    ? 'border-[var(--kpp-accent)] bg-[var(--kpp-accent-soft)]'
                    : 'border-[var(--kpp-border-strong)] bg-[var(--kpp-bg)] hover:border-[var(--kpp-accent)]'
                }`}
              >
                <Smartphone
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    paymentMethod === 'mpesa' ? 'text-[var(--kpp-accent)]' : 'text-[var(--kpp-text-secondary)]'
                  }`}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[var(--kpp-text)]">M-Pesa Express</p>
                  <p className="text-xs text-[var(--kpp-muted)] mt-0.5">Safaricom STK Push prompt</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('card');
                  setMpesaPromptSent(false);
                  setErrorMsg(null);
                }}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer flex items-start gap-3 ${
                  paymentMethod === 'card'
                    ? 'border-[var(--kpp-accent)] bg-[var(--kpp-accent-soft)]'
                    : 'border-[var(--kpp-border-strong)] bg-[var(--kpp-bg)] hover:border-[var(--kpp-accent)]'
                }`}
              >
                <CreditCard
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    paymentMethod === 'card' ? 'text-[var(--kpp-accent)]' : 'text-[var(--kpp-text-secondary)]'
                  }`}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[var(--kpp-text)]">Card Payment</p>
                  <p className="text-xs text-[var(--kpp-muted)] mt-0.5">Visa &amp; Mastercard</p>
                </div>
              </button>
            </div>

            {paymentMethod === 'mpesa' ? (
              <div className="pt-2 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1.5">
                    Safaricom M-Pesa Phone Number
                  </label>
                  <input
                    type="tel"
                    value={mpesaNumber}
                    onChange={(e) => {
                      setMpesaNumber(e.target.value);
                      setMpesaPromptSent(false);
                    }}
                    placeholder="0712 345 678"
                    className={inputClass}
                  />
                </div>

                {mpesaPromptSent ? (
                  <div className="p-4 rounded-xl border border-[var(--kpp-accent)]/40 bg-[var(--kpp-accent-soft)] space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--kpp-accent)]">
                      STK Prompt Dispatched
                    </p>
                    <p className="text-sm text-[var(--kpp-text)]">
                      Check your handset ({mpesaNumber}) and enter your M-Pesa PIN to authorize{' '}
                      <span className="font-semibold tabular-nums">{formatKes(totalKes)}</span>{' '}
                      to <span className="font-medium">Kipepeo Online Store</span>, then click{' '}
                      <span className="font-semibold">Complete Order</span> below.
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--kpp-muted)]">
                    You will receive an instant M-Pesa prompt on your phone to authorize payment.
                  </p>
                )}
              </div>
            ) : (
              <div className="pt-2 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1.5">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="AMINA WANJIKU"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1.5">
                    Card Number
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => handleCardNumberChange(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1.5">
                      Expiry (MM/YY)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cardExpiry}
                      onChange={(e) => handleExpiryChange(e.target.value)}
                      placeholder="09/28"
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1.5">
                      CVC
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="123"
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-5 bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-normal text-[var(--kpp-text)]">
            Order Summary
          </h2>

          <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.variant ?? 'default'}`}
                className="flex items-center gap-3.5"
              >
                <div className="w-14 h-14 rounded-lg overflow-hidden bg-[var(--kpp-surface-alt)] border border-[var(--kpp-border)] shrink-0">
                  <ProductImage src={item.imageUrl} alt={item.name} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--kpp-text)] truncate">{item.name}</p>
                  <p className="text-xs text-[var(--kpp-muted)] tabular-nums">
                    Qty {item.quantity}
                    {item.variant ? ` · ${item.variant}` : ''}
                  </p>
                </div>
                <span className="text-sm font-medium text-[var(--kpp-text)] tabular-nums shrink-0">
                  {formatKes(item.priceKes * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[var(--kpp-border)] space-y-2.5 text-sm tabular-nums">
            <div className="flex justify-between text-[var(--kpp-text-secondary)]">
              <span>Subtotal</span>
              <span>{formatKes(cartSubtotalKes)}</span>
            </div>
            <div className="flex justify-between text-[var(--kpp-text-secondary)]">
              <span>Delivery ({county})</span>
              <span>{shippingKes === 0 ? 'Free' : formatKes(shippingKes)}</span>
            </div>
            <div className="pt-3 border-t border-[var(--kpp-border)] flex justify-between text-base font-semibold text-[var(--kpp-text)]">
              <span>Total</span>
              <span>{formatKes(totalKes)}</span>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-700 dark:text-red-400"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !user}
            className="w-full py-3.5 px-5 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] hover:bg-[var(--kpp-accent-hover)] rounded-lg transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span>
              {submitting
                ? 'Processing Order...'
                : paymentMethod === 'mpesa' && !mpesaPromptSent
                ? `Send M-Pesa Prompt (${formatKes(totalKes)})`
                : `Complete Order · ${formatKes(totalKes)}`}
            </span>
          </button>

          <div className="flex items-center justify-center gap-2 text-xs text-[var(--kpp-muted)]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>SSL encrypted checkout · Kipepeo.co.ke</span>
          </div>
        </aside>
      </form>
    </section>
  );
}
