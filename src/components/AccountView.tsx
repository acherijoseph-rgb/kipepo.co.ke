import React, { useEffect, useState } from 'react';
import { LogOut, Package, Shield, User as UserIcon } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { KENYA_COUNTIES } from '../types';
import { formatKes, formatOrderDate } from '../utils/format';
import { ThemeSwitcher } from './ThemeSwitcher';

export function AccountView() {
  const {
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    userProfile,
    saveUserProfile,
    userOrders,
    cancelUserOrder,
    navigateTo,
  } = useStore();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [county, setCounty] = useState('Nairobi');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setFullName(userProfile.fullName);
      setPhone(userProfile.phone);
      setCounty(userProfile.county);
      setDeliveryAddress(userProfile.deliveryAddress);
    } else if (user) {
      setFullName(user.displayName || '');
    }
  }, [user, userProfile]);

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-[var(--kpp-muted)]">
        Loading account...
      </div>
    );
  }

  if (!user) {
    return (
      <section className="max-w-md mx-auto px-4 sm:px-6 py-20">
        <div className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-2xl p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-[var(--kpp-surface-alt)] mx-auto flex items-center justify-center text-[var(--kpp-accent)]">
            <UserIcon className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-normal text-[var(--kpp-text)]">
              My Kipepeo Account
            </h1>
            <p className="text-sm text-[var(--kpp-text-secondary)]">
              Sign in with Google to save your Kenyan delivery address, view receipts, and track
              orders in real time.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3 px-5 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] transition-colors cursor-pointer"
          >
            Continue with Google
          </button>
        </div>
      </section>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !deliveryAddress.trim()) return;
    setSaving(true);
    try {
      await saveUserProfile({
        fullName,
        email: user.email || '',
        phone,
        county,
        deliveryAddress,
      });
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-[var(--kpp-bg)] border border-[var(--kpp-border-strong)] rounded-lg text-[var(--kpp-text)] placeholder:text-[var(--kpp-muted)] focus:outline-none focus:border-[var(--kpp-accent)]';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--kpp-border)]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--kpp-accent)]">
            Customer Account
          </p>
          <h1 className="font-display text-3xl font-normal text-[var(--kpp-text)] mt-1">
            {user.displayName || 'Kipepeo Member'}
          </h1>
          <p className="text-xs text-[var(--kpp-muted)] mt-1">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigateTo('admin')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] transition-colors cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open Admin Dashboard</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[var(--kpp-border-strong)] text-[var(--kpp-text)] rounded-lg hover:bg-[var(--kpp-surface-alt)] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-normal text-[var(--kpp-text)]">
              Saved Delivery Profile
            </h2>
            <div>
              <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1">Full Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1">
                M-Pesa / Contact Phone
              </label>
              <input
                type="tel"
                required
                minLength={9}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+254 712 345 678"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1">County</label>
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
            <div>
              <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1">
                Street / Estate / Landmark
              </label>
              <input
                type="text"
                required
                minLength={4}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Westlands, Brookside Drive"
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 px-4 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] transition-colors cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Delivery Details'}
            </button>
          </form>

          <div className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl p-6 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--kpp-text)]">Storefront Theme Colour</h3>
            <ThemeSwitcher variant="surface" />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl font-normal text-[var(--kpp-text)]">
            Order History ({userOrders.length})
          </h2>

          {userOrders.length === 0 ? (
            <div className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl p-10 text-center space-y-3">
              <Package className="w-7 h-7 text-[var(--kpp-muted)] mx-auto stroke-[1.5]" aria-hidden="true" />
              <p className="text-sm font-medium text-[var(--kpp-text)]">No orders placed yet</p>
              <button
                type="button"
                onClick={() => navigateTo('shop', { category: 'All' })}
                className="px-4 py-2 text-xs font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg cursor-pointer"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {userOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--kpp-border)]">
                    <div>
                      <p className="font-mono text-sm font-medium text-[var(--kpp-text)]">
                        {order.trackingCode}
                      </p>
                      <p className="text-xs text-[var(--kpp-muted)] mt-0.5 tabular-nums">
                        {formatOrderDate(order.createdAt)} · {order.county} ·{' '}
                        {order.paymentMethod === 'mpesa' ? 'M-Pesa' : 'Card'} (
                        {order.paymentReference})
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="text-sm font-semibold text-[var(--kpp-text)]">
                        {formatKes(order.totalKes)}
                      </p>
                      <p className="text-xs capitalize text-[var(--kpp-accent)] font-medium">
                        {order.status}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs text-[var(--kpp-text-secondary)] space-y-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between tabular-nums">
                        <span>
                          {item.quantity}x {item.name}
                          {item.variant ? ` (${item.variant})` : ''}
                        </span>
                        <span>{formatKes(item.priceKes * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        navigateTo('track', { trackingCode: order.trackingCode })
                      }
                      className="text-xs font-medium text-[var(--kpp-accent)] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Track Delivery
                    </button>

                    {order.status === 'placed' && (
                      <button
                        type="button"
                        onClick={() => void cancelUserOrder(order.id, order.trackingCode)}
                        className="text-xs font-medium text-red-700 dark:text-red-400 hover:underline underline-offset-4 cursor-pointer"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
