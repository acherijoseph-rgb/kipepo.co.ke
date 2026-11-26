import { useEffect, useState } from 'react';
import { ArrowLeft, Check, MessageCircle, Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatKes } from '../utils/format';
import { ProductImage } from './ProductImage';

export function ProductDetailView() {
  const { products, selectedProductId, navigateTo, addToCart } = useStore();
  const product = products.find((p) => p.id === selectedProductId) || products[0];

  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] || '');
      setQuantity(1);
    }
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <p className="text-base text-[var(--kpp-text-secondary)]">Product not found.</p>
        <button
          type="button"
          onClick={() => navigateTo('shop', { category: 'All' })}
          className="px-5 py-2.5 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg cursor-pointer"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const hasDiscount =
    typeof product.compareAtKes === 'number' && product.compareAtKes > product.priceKes;

  const whatsappText = encodeURIComponent(
    `Hello Kipepeo.co.ke, I have a question about "${product.name}" (${formatKes(product.priceKes)}).`
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-14">
      <button
        type="button"
        onClick={() => navigateTo('shop', { category: product.category })}
        className="inline-flex items-center gap-2 text-xs font-medium text-[var(--kpp-text-secondary)] hover:text-[var(--kpp-text)] mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to {product.category}</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[var(--kpp-surface-alt)] border border-[var(--kpp-border)]">
            <ProductImage src={product.imageUrl} alt={product.name} />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2 pb-6 border-b border-[var(--kpp-border)]">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--kpp-muted)]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className={product.stock > 0 ? 'text-[var(--kpp-accent)] font-medium' : 'text-red-700 dark:text-red-400'}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-normal text-[var(--kpp-text)] leading-tight">
              {product.name}
            </h1>
            <div className="flex items-baseline gap-3 pt-2 tabular-nums">
              <span className="text-2xl font-semibold text-[var(--kpp-text)]">
                {formatKes(product.priceKes)}
              </span>
              {hasDiscount && (
                <span className="text-sm text-[var(--kpp-muted)] line-through">
                  {formatKes(product.compareAtKes!)}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm text-[var(--kpp-text-secondary)] leading-relaxed">{product.description}</p>

          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--kpp-text)]">
                Option: <span className="font-normal text-[var(--kpp-text-secondary)]">{selectedVariant}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = selectedVariant === variant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] border-[var(--kpp-accent)]'
                          : 'bg-[var(--kpp-surface)] text-[var(--kpp-text)] border-[var(--kpp-border-strong)] hover:border-[var(--kpp-accent)]'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <div className="inline-flex items-center border border-[var(--kpp-border-strong)] rounded-lg bg-[var(--kpp-surface)]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-[var(--kpp-text-secondary)] hover:text-[var(--kpp-text)] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-3 text-sm font-medium text-[var(--kpp-text)] tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="p-3 text-[var(--kpp-text-secondary)] hover:text-[var(--kpp-text)] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => addToCart(product, quantity, selectedVariant)}
              className="flex-1 py-3.5 px-6 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {product.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
            </button>
          </div>

          <div className="pt-4 border-t border-[var(--kpp-border)] space-y-3 text-xs text-[var(--kpp-text-secondary)]">
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-[var(--kpp-accent)] shrink-0" aria-hidden="true" />
              <span>{product.deliveryEstimate}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-[var(--kpp-accent)] shrink-0" aria-hidden="true" />
              <span>Pay securely via Safaricom M-Pesa or Visa / Mastercard</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[var(--kpp-accent)] shrink-0" aria-hidden="true" />
              <span>7-day hassle-free exchange on unused items in Nairobi &amp; major towns</span>
            </div>
          </div>

          <div className="pt-2">
            <a
              href={`https://wa.me/254700123456?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-medium text-[var(--kpp-accent)] hover:underline underline-offset-4"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Ask about this item on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
