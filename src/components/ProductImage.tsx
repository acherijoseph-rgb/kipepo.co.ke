import { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function ProductImage({ src, alt, className = 'w-full h-full object-cover' }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-[var(--kpp-surface-alt)] flex flex-col items-center justify-center p-6 text-center select-none"
      >
        <Package className="w-8 h-8 text-[var(--kpp-muted)] stroke-[1.5] mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-[var(--kpp-text-secondary)] line-clamp-2 max-w-[18ch]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
