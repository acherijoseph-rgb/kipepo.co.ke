import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Package, Search, Truck, XCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderStatus, OrderTracking } from '../types';
import { formatKes, formatOrderDate } from '../utils/format';

const STEPS: { key: OrderStatus; label: string; description: string }[] = [
  {
    key: 'placed',
    label: 'Order Placed',
    description: 'Received and queued at Nairobi Hub',
  },
  {
    key: 'confirmed',
    label: 'Payment & Packing',
    description: 'Quality inspected and sealed for transit',
  },
  {
    key: 'dispatched',
    label: 'In Transit',
    description: 'Out with Kipepeo rider or inter-county courier',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    description: 'Handed over at destination',
  },
];

export function TrackOrderView() {
  const { trackingLookupCode, lookupTrackingCode, userOrders } = useStore();
  const [queryCode, setQueryCode] = useState(trackingLookupCode || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OrderTracking | null>(null);
  const [searched, setSearched] = useState(false);

  const performLookup = async (code: string) => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    setLoading(true);
    setSearched(true);
    try {
      const found = await lookupTrackingCode(trimmed);
      setResult(found);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (trackingLookupCode) {
      setQueryCode(trackingLookupCode);
      void performLookup(trackingLookupCode);
    }
  }, [trackingLookupCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void performLookup(queryCode);
  };

  const activeStepIndex = result
    ? STEPS.findIndex((s) => s.key === result.status)
    : -1;

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--kpp-accent)]">
          Real-Time Fulfillment
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-normal text-[var(--kpp-text)]">
          Track Your Kipepeo Order
        </h1>
        <p className="text-sm text-[var(--kpp-text-secondary)] max-w-xl">
          Enter your tracking code (for example <span className="font-mono">KPP-2026-84K2M</span>)
          to inspect live dispatch status across Kenya.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[var(--kpp-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={queryCode}
            onChange={(e) => setQueryCode(e.target.value.toUpperCase())}
            placeholder="Enter tracking code (e.g. KPP-2026-84K2M)"
            aria-label="Order tracking code"
            className="w-full pl-11 pr-4 py-3 text-sm font-mono bg-[var(--kpp-surface)] border border-[var(--kpp-border-strong)] rounded-lg text-[var(--kpp-text)] placeholder:font-sans placeholder:text-[var(--kpp-muted)] focus:outline-none focus:border-[var(--kpp-accent)]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] transition-colors cursor-pointer whitespace-nowrap"
        >
          {loading ? 'Checking...' : 'Track Order'}
        </button>
      </form>

      {userOrders.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-[var(--kpp-muted)]">Your Recent Orders</p>
          <div className="flex flex-wrap gap-2">
            {userOrders.slice(0, 5).map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => {
                  setQueryCode(ord.trackingCode);
                  void performLookup(ord.trackingCode);
                }}
                className="px-3.5 py-2 text-xs font-mono bg-[var(--kpp-surface)] border border-[var(--kpp-border-strong)] rounded-lg hover:border-[var(--kpp-accent)] text-[var(--kpp-text)] transition-colors cursor-pointer tabular-nums"
              >
                {ord.trackingCode} · {formatKes(ord.totalKes)}
              </button>
            ))}
          </div>
        </div>
      )}

      {searched && !loading && !result && (
        <div className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl p-8 text-center space-y-2">
          <p className="text-base font-medium text-[var(--kpp-text)]">No order found for "{queryCode}"</p>
          <p className="text-sm text-[var(--kpp-muted)]">
            Verify your tracking code from your checkout receipt or My Account order history.
          </p>
        </div>
      )}

      {result && (
        <div className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-2xl p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--kpp-border)]">
            <div>
              <p className="text-xs text-[var(--kpp-muted)] uppercase tracking-wider">Tracking Code</p>
              <p className="font-mono text-xl font-medium text-[var(--kpp-text)] mt-0.5">
                {result.trackingCode}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-6 text-sm tabular-nums">
              <div>
                <p className="text-xs text-[var(--kpp-muted)]">Destination</p>
                <p className="font-medium text-[var(--kpp-text)] mt-0.5">{result.county}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--kpp-muted)]">Items</p>
                <p className="font-medium text-[var(--kpp-text)] mt-0.5">{result.itemCount}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--kpp-muted)]">Total</p>
                <p className="font-medium text-[var(--kpp-text)] mt-0.5">{formatKes(result.totalKes)}</p>
              </div>
            </div>
          </div>

          {result.status === 'cancelled' ? (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-400">
              <XCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">Order Cancelled</p>
                <p className="text-xs mt-0.5">
                  Updated {formatOrderDate(result.updatedAt)}. Contact WhatsApp support for refund assistance.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
              {STEPS.map((step, index) => {
                const completed = index <= activeStepIndex;
                const isCurrent = index === activeStepIndex;
                return (
                  <div
                    key={step.key}
                    className={`p-4 rounded-xl border ${
                      isCurrent
                        ? 'border-[var(--kpp-accent)] bg-[var(--kpp-accent-soft)]'
                        : completed
                        ? 'border-[var(--kpp-border-strong)] bg-[var(--kpp-bg)]'
                        : 'border-[var(--kpp-border)] bg-[var(--kpp-surface)] opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      {completed ? (
                        index === 3 ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--kpp-accent)]" aria-hidden="true" />
                        ) : index === 2 ? (
                          <Truck className="w-4 h-4 text-[var(--kpp-accent)]" aria-hidden="true" />
                        ) : (
                          <Package className="w-4 h-4 text-[var(--kpp-accent)]" aria-hidden="true" />
                        )
                      ) : (
                        <Clock className="w-4 h-4 text-[var(--kpp-muted)]" aria-hidden="true" />
                      )}
                      <span className="text-xs font-semibold uppercase tracking-wider text-[var(--kpp-text)]">
                        {step.label}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--kpp-text-secondary)] leading-relaxed">{step.description}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-4 border-t border-[var(--kpp-border)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--kpp-muted)]">
            <span>
              Payment: {result.paymentMethod === 'mpesa' ? 'M-Pesa' : 'Card'} ·{' '}
              <span className="capitalize">{result.paymentStatus}</span>
            </span>
            <span>Last updated {formatOrderDate(result.updatedAt)}</span>
          </div>
        </div>
      )}
    </section>
  );
}
