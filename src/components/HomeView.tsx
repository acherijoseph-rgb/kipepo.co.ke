import { ArrowRight, CreditCard, ShieldCheck, Smartphone, Truck } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/seedProducts';
import { useStore } from '../context/StoreContext';
import { PRODUCT_CATEGORIES } from '../types';
import { ProductCard } from './ProductCard';
import { ProductImage } from './ProductImage';
import { ThemeSwitcher } from './ThemeSwitcher';

export function HomeView() {
  const { products, navigateTo } = useStore();

  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const displayProducts =
    featuredProducts.length >= 3 ? featuredProducts : products.slice(0, 6);

  return (
    <div>
      {/* Section 1: Editorial Split Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 lg:pt-12 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2 lg:py-6 space-y-8">
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--kpp-accent)]">
                Kipepeo Online Store · Nairobi &amp; Nationwide
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-normal tracking-tight text-[var(--kpp-text)] leading-[1.08] [text-wrap:balance]">
                Everything you love, in one place.
              </h1>
              <p className="text-base text-[var(--kpp-text-secondary)] leading-relaxed max-w-md">
                Discover thoughtfully sourced fashion, skincare, studio audio, footwear, and
                homeware—with instant M-Pesa checkout and reliable doorstep delivery across Kenya.
              </p>
            </div>

            <div className="space-y-5 pt-2">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigateTo('shop', { category: 'All' })}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explore the Collection</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('track')}
                  className="px-4 py-3 text-sm font-medium text-[var(--kpp-text)] hover:text-[var(--kpp-accent)] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Track an Order
                </button>
              </div>

              <div className="pt-2 border-t border-[var(--kpp-border)]">
                <p className="text-xs text-[var(--kpp-muted)] mb-2">Theme Palette</p>
                <ThemeSwitcher variant="surface" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="aspect-[16/9] lg:aspect-auto lg:h-full min-h-[300px] sm:min-h-[420px] rounded-2xl overflow-hidden bg-[var(--kpp-surface-alt)] border border-[var(--kpp-border)]">
              <ProductImage
                src={HERO_IMAGE_URL}
                alt="Curated Kipepeo collection of leather goods, botanical skincare, wireless headphones, and ceramics in a sunlit Nairobi studio"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Service Strip */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[var(--kpp-border)] rounded-xl bg-[var(--kpp-surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--kpp-border)]">
          <div className="p-5 flex items-start gap-3.5">
            <Smartphone className="w-5 h-5 text-[var(--kpp-accent)] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[var(--kpp-text)]">M-Pesa Checkout</p>
              <p className="text-xs text-[var(--kpp-muted)] mt-0.5">Instant Safaricom STK Push</p>
            </div>
          </div>
          <div className="p-5 flex items-start gap-3.5">
            <CreditCard className="w-5 h-5 text-[var(--kpp-accent)] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[var(--kpp-text)]">Card Payments</p>
              <p className="text-xs text-[var(--kpp-muted)] mt-0.5">Visa &amp; Mastercard encrypted</p>
            </div>
          </div>
          <div className="p-5 flex items-start gap-3.5">
            <Truck className="w-5 h-5 text-[var(--kpp-accent)] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[var(--kpp-text)]">Delivery Across Kenya</p>
              <p className="text-xs text-[var(--kpp-muted)] mt-0.5">Free shipping over KES 5,000</p>
            </div>
          </div>
          <div className="p-5 flex items-start gap-3.5">
            <ShieldCheck className="w-5 h-5 text-[var(--kpp-accent)] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[var(--kpp-text)]">Secure Shopping</p>
              <p className="text-xs text-[var(--kpp-muted)] mt-0.5">Live tracking on every order</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[var(--kpp-border)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--kpp-accent)]">
              Curated Highlights
            </p>
            <h2 className="font-display text-3xl font-normal text-[var(--kpp-text)] mt-1">
              Featured Products
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'All' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--kpp-accent)] hover:underline underline-offset-4 cursor-pointer self-start sm:self-auto"
          >
            <span>Shop all products</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {displayProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Section 3: Shop by Category & Marketplace Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[var(--kpp-border)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--kpp-accent)]">
              Departments
            </p>
            <h2 className="font-display text-3xl font-normal text-[var(--kpp-text)] [text-wrap:balance]">
              Built for modern shopping across Kenya
            </h2>
            <p className="text-sm text-[var(--kpp-text-secondary)] leading-relaxed">
              Every department on Kipepeo.co.ke is vetted for lasting craftsmanship, transparent
              Kenyan Shilling pricing, and fast dispatch from our Nairobi hub to Mombasa, Kisumu,
              Nakuru, Eldoret, and beyond.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('about')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--kpp-accent)] hover:underline underline-offset-4 cursor-pointer pt-1"
            >
              <span>Read our story</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="lg:col-span-7 divide-y divide-[var(--kpp-border)] border-y border-[var(--kpp-border)]">
            {PRODUCT_CATEGORIES.map((category, index) => {
              const count = products.filter((p) => p.category === category).length;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => navigateTo('shop', { category })}
                  className="w-full py-4 px-2 flex items-center justify-between gap-4 text-left hover:bg-[var(--kpp-accent-soft)] transition-colors cursor-pointer group"
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="font-mono text-xs text-[var(--kpp-accent)] tabular-nums">
                      0{index + 1}
                    </span>
                    <span className="text-base font-medium text-[var(--kpp-text)] truncate">
                      {category}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 text-xs text-[var(--kpp-muted)] tabular-nums">
                    <span>{count} {count === 1 ? 'item' : 'items'}</span>
                    <ArrowRight
                      className="w-4 h-4 text-[var(--kpp-accent)] transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
