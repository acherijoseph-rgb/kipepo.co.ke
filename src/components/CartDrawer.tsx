import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatKes } from '../utils/format';
import { ProductImage } from './ProductImage';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotalKes,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    navigateTo,
  } = useStore();

  if (!isCartOpen) return null;

  const freeDeliveryThreshold = 5000;
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - cartSubtotalKes);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[var(--kpp-bg)] h-full flex flex-col border-l border-[var(--kpp-border)] shadow-2xl">
        <div className="px-6 py-5 border-b border-[var(--kpp-border)] flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-medium text-[var(--kpp-text)]">
              Your Bag ({cartCount})
            </h2>
            <p className="text-xs text-[var(--kpp-muted)] mt-0.5 tabular-nums">
              {remainingForFreeDelivery === 0 && cartSubtotalKes > 0
                ? 'Qualifies for complimentary Kenya delivery'
                : `Add ${formatKes(remainingForFreeDelivery)} more for free nationwide delivery`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close bag"
            className="p-2 text-[var(--kpp-text-secondary)] hover:text-[var(--kpp-text)] rounded-lg hover:bg-[var(--kpp-surface-alt)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[var(--kpp-surface-alt)] flex items-center justify-center text-[var(--kpp-text-secondary)]">
                <ShoppingBag className="w-6 h-6 stroke-[1.5]" />
              </div>
              <div className="space-y-1">
                <p className="text-base font-medium text-[var(--kpp-text)]">Your bag is empty</p>
                <p className="text-sm text-[var(--kpp-muted)] max-w-xs">
                  Explore curated fashion, beauty, electronics, and homeware delivered across Kenya.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigateTo('shop', { category: 'All' });
                }}
                className="px-5 py-2.5 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] transition-colors cursor-pointer"
              >
                Browse Collection
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.variant ?? 'default'}`}
                className="flex gap-4 pb-5 border-b border-[var(--kpp-border)] last:border-b-0"
              >
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-[var(--kpp-surface-alt)] shrink-0 border border-[var(--kpp-border)]">
                  <ProductImage src={item.imageUrl} alt={item.name} />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--kpp-text)] truncate">{item.name}</p>
                      {item.variant && (
                        <p className="text-xs text-[var(--kpp-muted)] mt-0.5">{item.variant}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.variant)}
                      aria-label={`Remove ${item.name}`}
                      className="p-1.5 text-[var(--kpp-muted)] hover:text-red-700 dark:hover:text-red-400 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[var(--kpp-border-strong)] rounded-lg bg-[var(--kpp-surface)]">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.variant, item.quantity - 1)
                        }
                        className="p-2 text-[var(--kpp-text-secondary)] hover:text-[var(--kpp-text)] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-medium text-[var(--kpp-text)] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.variant, item.quantity + 1)
                        }
                        className="p-2 text-[var(--kpp-text-secondary)] hover:text-[var(--kpp-text)] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-medium text-[var(--kpp-text)] tabular-nums">
                      {formatKes(item.priceKes * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-[var(--kpp-border)] bg-[var(--kpp-surface)] space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--kpp-text-secondary)]">Subtotal</span>
              <span className="text-base font-semibold text-[var(--kpp-text)] tabular-nums">
                {formatKes(cartSubtotalKes)}
              </span>
            </div>
            <p className="text-xs text-[var(--kpp-muted)]">
              M-Pesa Express &amp; Visa/Mastercard accepted at checkout.
            </p>
            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                navigateTo('checkout');
              }}
              className="w-full py-3 px-5 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
