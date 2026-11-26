import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CategoryName, PRODUCT_CATEGORIES } from '../types';
import { ProductCard } from './ProductCard';

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export function ShopView() {
  const { products, productsLoading, selectedCategory, setSelectedCategory } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const categories: (CategoryName | 'All')[] = ['All', ...PRODUCT_CATEGORIES];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.isActive) return false;
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.priceKes - b.priceKes);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.priceKes - a.priceKes);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--kpp-border)]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--kpp-accent)]">
            Kipepeo Catalogue
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[var(--kpp-text)] mt-1">
            {selectedCategory === 'All' ? 'Shop All Products' : selectedCategory}
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="w-4 h-4 text-[var(--kpp-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full pl-10 pr-8 py-2.5 text-sm bg-[var(--kpp-surface)] border border-[var(--kpp-border-strong)] rounded-lg text-[var(--kpp-text)] placeholder:text-[var(--kpp-muted)] focus:outline-none focus:border-[var(--kpp-accent)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--kpp-muted)] hover:text-[var(--kpp-text)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="px-3.5 py-2.5 text-sm bg-[var(--kpp-surface)] border border-[var(--kpp-border-strong)] rounded-lg text-[var(--kpp-text)] focus:outline-none focus:border-[var(--kpp-accent)] cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="py-5 flex items-center gap-2 overflow-x-auto">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)]'
                  : 'bg-[var(--kpp-surface-alt)] text-[var(--kpp-text-secondary)] hover:text-[var(--kpp-text)]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="mb-6 flex items-center justify-between text-xs text-[var(--kpp-muted)] tabular-nums">
        <span>
          Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
        </span>
        <span>All prices inclusive of Kenyan VAT</span>
      </div>

      {productsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="space-y-3 animate-pulse">
              <div className="aspect-[4/3] rounded-xl bg-[var(--kpp-surface-alt)]" />
              <div className="h-4 w-2/3 rounded bg-[var(--kpp-surface-alt)]" />
              <div className="h-4 w-1/3 rounded bg-[var(--kpp-surface-alt)]" />
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-20 text-center border border-[var(--kpp-border)] rounded-xl bg-[var(--kpp-surface)] space-y-3">
          <p className="text-base font-medium text-[var(--kpp-text)]">No matching products found</p>
          <p className="text-sm text-[var(--kpp-muted)]">
            Try clearing your search or switching to another department.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="px-4 py-2 text-xs font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
