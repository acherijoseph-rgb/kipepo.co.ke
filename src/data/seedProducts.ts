import { Product } from '../types';

export const HERO_IMAGE_URL = '/src/assets/images/hero_kipepeo_editorial_1795685609552.jpg';

export const STUDIO_IMAGE_PRESETS = [
  {
    label: 'Cognac Leather Tote',
    url: '/src/assets/images/product_leather_tote_1795685609212.jpg',
  },
  {
    label: 'Botanical Facial Serum & Balm',
    url: '/src/assets/images/product_amber_serum_1795685610144.jpg',
  },
  {
    label: 'Wireless Studio Headphones',
    url: '/src/assets/images/product_studio_headphones_1795685609986.jpg',
  },
  {
    label: 'Ribbed Ceramic Vase Duo',
    url: '/src/assets/images/product_ceramic_vessel_1795685610353.jpg',
  },
  {
    label: 'Minimalist Court Sneakers',
    url: '/src/assets/images/product_court_sneakers_1795685610555.jpg',
  },
  {
    label: 'Stainless Steel Wristwatch',
    url: '/src/assets/images/product_minimal_watch_1795685611623.jpg',
  },
  {
    label: 'Woven Sisal & Leather Basket',
    url: '/src/assets/images/product_woven_basket_1795685611986.jpg',
  },
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'kpp-amani-leather-tote',
    name: 'Amani Structured Leather Tote',
    slug: 'amani-structured-leather-tote',
    category: 'Fashion & Accessories',
    priceKes: 12800,
    compareAtKes: 14500,
    description:
      'Hand-finished in full-grain pebbled calfskin with solid brushed brass hardware and a padded interior sleeve sized for a 14-inch laptop. Built for daily commutes across Nairobi and weekend travel.',
    imageUrl: '/src/assets/images/product_leather_tote_1795685609212.jpg',
    variants: ['Cognac', 'Espresso', 'Obsidian'],
    stock: 14,
    featured: true,
    isActive: true,
    deliveryEstimate: 'Same-day Nairobi · 1–2 days nationwide',
  },
  {
    id: 'kpp-lumina-botanical-serum',
    name: 'Lumina Botanical Serum & Balm Duo',
    slug: 'lumina-botanical-serum-duo',
    category: 'Beauty & Skincare',
    priceKes: 4650,
    description:
      'Cold-pressed Kenyan moringa, baobab seed oil, and stabilized vitamin C paired with our whipped shea restorative night balm. Formulated for radiant hydration in dry highland and coastal climates.',
    imageUrl: '/src/assets/images/product_amber_serum_1795685610144.jpg',
    variants: ['30ml + 50g Set', '30ml Serum Only'],
    stock: 28,
    featured: true,
    isActive: true,
    deliveryEstimate: 'Same-day Nairobi · 1–2 days nationwide',
  },
  {
    id: 'kpp-sauti-anc-headphones',
    name: 'Sauti Studio ANC Wireless Headphones',
    slug: 'sauti-studio-anc-headphones',
    category: 'Electronics & Audio',
    priceKes: 18500,
    compareAtKes: 21000,
    description:
      'Hybrid active noise cancellation up to 42dB, 55-hour battery life with USB-C fast charging, and supple memory-foam ear cushions tuned for studio clarity and clear calls.',
    imageUrl: '/src/assets/images/product_studio_headphones_1795685609986.jpg',
    variants: ['Matte Obsidian', 'Warm Titanium'],
    stock: 11,
    featured: true,
    isActive: true,
    deliveryEstimate: 'Next-day delivery across Kenya',
  },
  {
    id: 'kpp-kilimani-stoneware-duo',
    name: 'Kilimani Ribbed Stoneware Vase Duo',
    slug: 'kilimani-ribbed-stoneware-duo',
    category: 'Home & Living',
    priceKes: 6200,
    description:
      'Wheel-thrown ceramic vessels finished in warm raw terracotta and speckled oat matte glaze. Watertight interior lining suitable for fresh cut florals or dried botanical arrangements.',
    imageUrl: '/src/assets/images/product_ceramic_vessel_1795685610353.jpg',
    variants: ['Terracotta & Oat Set', 'Oat Matte Pair'],
    stock: 19,
    featured: true,
    isActive: true,
    deliveryEstimate: '1–2 days securely boxed delivery',
  },
  {
    id: 'kpp-nairobi-court-sneakers',
    name: 'Nairobi Court Leather Sneakers',
    slug: 'nairobi-court-leather-sneakers',
    category: 'Shoes & Bags',
    priceKes: 9400,
    description:
      'Minimalist low-top silhouette crafted from breathable full-grain leather with contrast sand suede heel tabs, cushioned cork-blend footbeds, and stitched rubber cup soles.',
    imageUrl: '/src/assets/images/product_court_sneakers_1795685610555.jpg',
    variants: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'],
    stock: 22,
    featured: true,
    isActive: true,
    deliveryEstimate: 'Same-day Nairobi · 1–2 days nationwide',
  },
  {
    id: 'kpp-savanna-steel-watch',
    name: 'Savanna Minimalist Steel Watch',
    slug: 'savanna-minimalist-steel-watch',
    category: 'Fashion & Accessories',
    priceKes: 15900,
    compareAtKes: 17800,
    description:
      '39mm brushed 316L stainless steel case with scratch-resistant sapphire crystal, warm ivory dial, Japanese quartz precision movement, and quick-release vegetable-tanned leather strap.',
    imageUrl: '/src/assets/images/product_minimal_watch_1795685611623.jpg',
    variants: ['Tan Calfskin 39mm', 'Espresso Strap 39mm'],
    stock: 9,
    featured: true,
    isActive: true,
    deliveryEstimate: 'Insured 1–2 day courier nationwide',
  },
  {
    id: 'kpp-kiondo-heritage-basket',
    name: 'Kiondo Heritage Sisal & Leather Tote',
    slug: 'kiondo-heritage-sisal-tote',
    category: 'Shoes & Bags',
    priceKes: 5400,
    description:
      'Hand-woven Kenyan highland sisal paired with structured cognac saddle-leather handles, brass buckle closure, and organic cotton inner lining with zip pocket.',
    imageUrl: '/src/assets/images/product_woven_basket_1795685611986.jpg',
    variants: ['Natural & Cognac', 'Natural & Espresso'],
    stock: 16,
    featured: false,
    isActive: true,
    deliveryEstimate: 'Same-day Nairobi · 1–2 days nationwide',
  },
];
