import { Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { formatKes } from '../utils/format';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigateTo, addToCart } = useStore();
  const hasDiscount =
    typeof product.compareAtKes === 'number' && product.compareAtKes > product.priceKes;

  return (
    <article className="group flex flex-col">
      <div
        onClick={() => navigateTo('product', { productId: product.id })}
        className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[var(--kpp-surface-alt)] border border-[var(--kpp-border)] cursor-pointer"
      >
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        {product.stock > 0 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addToCart(product, 1);
            }}
            aria-label={`Quick add ${product.name} to bag`}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[var(--kpp-accent-hover)] transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add to Bag</span>
          </button>
        )}
      </div>

      <div className="pt-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-xs text-[var(--kpp-muted)] uppercase tracking-wider">
            <span className="truncate">{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className={product.stock > 0 ? 'text-[var(--kpp-accent)] font-medium' : 'text-red-700 dark:text-red-400'}>
              {product.stock > 0 ? 'In Stock' : 'Sold Out'}
            </span>
          </div>
          <h3
            onClick={() => navigateTo('product', { productId: product.id })}
            className="mt-1.5 text-base font-semibold text-[var(--kpp-text)] leading-snug cursor-pointer hover:text-[var(--kpp-accent)] hover:underline underline-offset-4 transition-colors"
          >
            {product.name}
          </h3>
        </div>

        <div className="flex items-baseline gap-2.5 tabular-nums pt-0.5">
          <span className="text-[15px] font-medium text-[var(--kpp-text)]">
            {formatKes(product.priceKes)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-[var(--kpp-muted)] line-through">
              {formatKes(product.compareAtKes!)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
