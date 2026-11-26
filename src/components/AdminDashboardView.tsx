import React, { useMemo, useState } from 'react';
import { Check, Pencil, Plus, RefreshCw, Trash2, Upload } from 'lucide-react';
import { STUDIO_IMAGE_PRESETS } from '../data/seedProducts';
import { useStore } from '../context/StoreContext';
import {
  CategoryName,
  OrderStatus,
  PRODUCT_CATEGORIES,
  PaymentStatus,
  Product,
} from '../types';
import { formatKes, formatOrderDate } from '../utils/format';
import { ProductImage } from './ProductImage';
import { ThemeSwitcher } from './ThemeSwitcher';

type AdminTab = 'products' | 'orders' | 'inquiries';

interface ProductFormState {
  name: string;
  category: CategoryName;
  priceKes: string;
  compareAtKes: string;
  description: string;
  imageUrl: string;
  variantsText: string;
  stock: string;
  featured: boolean;
  isActive: boolean;
  deliveryEstimate: string;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  category: 'Fashion & Accessories',
  priceKes: '',
  compareAtKes: '',
  description: '',
  imageUrl: STUDIO_IMAGE_PRESETS[0].url,
  variantsText: 'Standard',
  stock: '15',
  featured: true,
  isActive: true,
  deliveryEstimate: 'Same-day Nairobi · 1–2 days nationwide',
};

export function AdminDashboardView() {
  const {
    user,
    isAdmin,
    signInWithGoogle,
    products,
    usingSeedCatalog,
    seedInitialCatalog,
    createProduct,
    updateProduct,
    deleteProduct,
    allOrders,
    updateOrderStatus,
    inquiries,
    resolveInquiry,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const metrics = useMemo(() => {
    const activeCount = products.filter((p) => p.isActive).length;
    const totalRevenue = allOrders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalKes, 0);
    const pendingFulfillment = allOrders.filter(
      (o) => o.status === 'placed' || o.status === 'confirmed'
    ).length;
    return {
      activeCount,
      totalOrders: allOrders.length,
      totalRevenue,
      pendingFulfillment,
    };
  }, [products, allOrders]);

  if (!user) {
    return (
      <section className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-normal text-[var(--kpp-text)]">
          Kipepeo Admin Console
        </h1>
        <p className="text-sm text-[var(--kpp-text-secondary)]">
          Sign in with your administrator Google account to manage products, pricing, and Kenya
          orders.
        </p>
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          className="px-6 py-3 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg cursor-pointer"
        >
          Sign in with Google
        </button>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="max-w-lg mx-auto px-4 py-20 text-center space-y-3">
        <h1 className="font-display text-2xl font-normal text-[var(--kpp-text)]">
          Administrator Access Required
        </h1>
        <p className="text-sm text-[var(--kpp-text-secondary)]">
          Signed in as <span className="font-medium text-[var(--kpp-text)]">{user.email}</span>. This
          account does not hold store management permissions.
        </p>
      </section>
    );
  }

  const startCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      category: p.category,
      priceKes: String(p.priceKes),
      compareAtKes: p.compareAtKes ? String(p.compareAtKes) : '',
      description: p.description,
      imageUrl: p.imageUrl,
      variantsText: p.variants.join(', '),
      stock: String(p.stock),
      featured: p.featured,
      isActive: p.isActive,
      deliveryEstimate: p.deliveryEstimate,
    });
    setShowForm(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxWidth = 800;
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.78);
        if (compressed.length > 175000) {
          showToast('Image is too detailed; select a smaller photo or studio preset.');
          return;
        }
        setForm((prev) => ({ ...prev, imageUrl: compressed }));
        showToast('Product photo prepared');
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(form.priceKes);
    const compareAt = form.compareAtKes ? Number(form.compareAtKes) : undefined;
    const stock = Number(form.stock);
    if (!form.name.trim() || Number.isNaN(price) || price <= 0) {
      showToast('Enter a valid product name and KES price.');
      return;
    }
    if (form.description.trim().length < 10) {
      showToast('Description must be at least 10 characters.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name,
        category: form.category,
        priceKes: price,
        compareAtKes: compareAt,
        description: form.description,
        imageUrl: form.imageUrl,
        variants: form.variantsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        stock: Number.isNaN(stock) ? 0 : stock,
        featured: form.featured,
        isActive: form.isActive,
        deliveryEstimate: form.deliveryEstimate,
      };
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await createProduct(payload);
      }
      setShowForm(false);
      setEditingId(null);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-[var(--kpp-bg)] border border-[var(--kpp-border-strong)] rounded-lg text-[var(--kpp-text)] focus:outline-none focus:border-[var(--kpp-accent)]';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--kpp-border)]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--kpp-accent)]">
            Store Management · {user.email}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[var(--kpp-text)] mt-1">
            Kipepeo Admin Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {usingSeedCatalog && (
            <button
              type="button"
              onClick={() => void seedInitialCatalog()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[var(--kpp-accent)] text-[var(--kpp-accent)] rounded-lg hover:bg-[var(--kpp-accent-soft)] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sync Starter Catalog</span>
            </button>
          )}
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Store Theme Selection */}
      <div className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[var(--kpp-text)]">Storefront Theme Colour</p>
          <p className="text-xs text-[var(--kpp-muted)]">
            Preview and switch the active palette across Kipepeo.co.ke
          </p>
        </div>
        <ThemeSwitcher variant="surface" />
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-[var(--kpp-border)] rounded-xl bg-[var(--kpp-surface)] divide-y lg:divide-y-0 divide-x divide-[var(--kpp-border)] tabular-nums">
        <div className="p-5">
          <p className="text-xs text-[var(--kpp-muted)]">Total Revenue</p>
          <p className="text-2xl font-semibold text-[var(--kpp-text)] mt-1">
            {formatKes(metrics.totalRevenue)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[var(--kpp-muted)]">Total Orders</p>
          <p className="text-2xl font-semibold text-[var(--kpp-text)] mt-1">{metrics.totalOrders}</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[var(--kpp-muted)]">Pending Dispatch</p>
          <p className="text-2xl font-semibold text-[var(--kpp-accent)] mt-1">
            {metrics.pendingFulfillment}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[var(--kpp-muted)]">Active Products</p>
          <p className="text-2xl font-semibold text-[var(--kpp-text)] mt-1">{metrics.activeCount}</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--kpp-border)] pb-3">
        {(
          [
            { id: 'products', label: `Products (${products.length})` },
            { id: 'orders', label: `Orders & Payments (${allOrders.length})` },
            { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
          ] as { id: AdminTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer tabular-nums ${
              activeTab === tab.id
                ? 'bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)]'
                : 'bg-[var(--kpp-surface-alt)] text-[var(--kpp-text-secondary)] hover:text-[var(--kpp-text)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Product Add/Edit Drawer Form */}
      {showForm && activeTab === 'products' && (
        <form
          onSubmit={handleSaveProduct}
          className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-normal text-[var(--kpp-text)]">
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-[var(--kpp-muted)] hover:text-[var(--kpp-text)] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1">
                Product Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as CategoryName })}
                className={`${inputClass} cursor-pointer`}
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1">
                Price (KES)
              </label>
              <input
                type="number"
                required
                min={1}
                value={form.priceKes}
                onChange={(e) => setForm({ ...form, priceKes: e.target.value })}
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1">
                Compare-at Price (Optional KES)
              </label>
              <input
                type="number"
                min={0}
                value={form.compareAtKes}
                onChange={(e) => setForm({ ...form, compareAtKes: e.target.value })}
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1">
                Stock Quantity
              </label>
              <input
                type="number"
                required
                min={0}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1">
                Variants (comma-separated)
              </label>
              <input
                type="text"
                value={form.variantsText}
                onChange={(e) => setForm({ ...form, variantsText: e.target.value })}
                placeholder="Cognac, Obsidian"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div>
                <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1">
                  Delivery Estimate
                </label>
                <input
                  type="text"
                  required
                  value={form.deliveryEstimate}
                  onChange={(e) => setForm({ ...form, deliveryEstimate: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1 text-xs font-medium text-[var(--kpp-text)]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  <span>Featured on Homepage</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  <span>Active in Storefront</span>
                </label>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <label className="block text-xs font-medium text-[var(--kpp-text-secondary)]">
                Product Photo (Studio Preset, URL, or Upload)
              </label>
              <div className="aspect-[4/3] w-48 rounded-lg overflow-hidden bg-[var(--kpp-surface-alt)] border border-[var(--kpp-border)]">
                <ProductImage src={form.imageUrl} alt={form.name || 'Preview'} />
              </div>
              <select
                value={
                  STUDIO_IMAGE_PRESETS.some((p) => p.url === form.imageUrl) ? form.imageUrl : ''
                }
                onChange={(e) => {
                  if (e.target.value) setForm({ ...form, imageUrl: e.target.value });
                }}
                className="w-full px-3 py-2 text-xs bg-[var(--kpp-bg)] border border-[var(--kpp-border-strong)] rounded-lg text-[var(--kpp-text)]"
              >
                <option value="">Choose studio preset...</option>
                {STUDIO_IMAGE_PRESETS.map((preset) => (
                  <option key={preset.url} value={preset.url}>
                    {preset.label}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://... or /src/assets/..."
                  className="flex-1 px-3 py-2 text-xs bg-[var(--kpp-bg)] border border-[var(--kpp-border-strong)] rounded-lg text-[var(--kpp-text)]"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[var(--kpp-border-strong)] rounded-lg text-[var(--kpp-text)] hover:bg-[var(--kpp-surface-alt)] cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] cursor-pointer"
            >
              {saving ? 'Saving Product...' : editingId ? 'Save Changes' : 'Publish Product'}
            </button>
          </div>
        </form>
      )}

      {/* Products Table */}
      {activeTab === 'products' && (
        <div className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--kpp-border)] text-xs uppercase tracking-wider text-[var(--kpp-muted)]">
                <th className="py-3.5 px-4 font-medium">Product</th>
                <th className="py-3.5 px-4 font-medium">Category</th>
                <th className="py-3.5 px-4 font-medium">Price</th>
                <th className="py-3.5 px-4 font-medium">Stock</th>
                <th className="py-3.5 px-4 font-medium">Status</th>
                <th className="py-3.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--kpp-border)] tabular-nums">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-[var(--kpp-bg)]/60">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-9 rounded-md overflow-hidden bg-[var(--kpp-surface-alt)] border border-[var(--kpp-border)] shrink-0">
                        <ProductImage src={product.imageUrl} alt={product.name} />
                      </div>
                      <span className="font-medium text-[var(--kpp-text)]">{product.name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[var(--kpp-text-secondary)]">{product.category}</td>
                  <td className="py-3.5 px-4 font-medium text-[var(--kpp-text)]">
                    {formatKes(product.priceKes)}
                  </td>
                  <td className="py-3.5 px-4 text-[var(--kpp-text-secondary)]">{product.stock}</td>
                  <td className="py-3.5 px-4 text-xs">
                    <span className={product.isActive ? 'text-[var(--kpp-accent)] font-medium' : 'text-[var(--kpp-muted)]'}>
                      {product.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(product)}
                        aria-label={`Edit ${product.name}`}
                        className="p-1.5 text-[var(--kpp-text-secondary)] hover:text-[var(--kpp-text)] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      {!usingSeedCatalog && (
                        <button
                          type="button"
                          onClick={() => void deleteProduct(product.id)}
                          aria-label={`Delete ${product.name}`}
                          className="p-1.5 text-[var(--kpp-muted)] hover:text-red-700 dark:hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Orders & Payments Table */}
      {activeTab === 'orders' && (
        <div className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl overflow-x-auto">
          {allOrders.length === 0 ? (
            <div className="p-12 text-center text-sm text-[var(--kpp-muted)]">
              No customer orders have been placed yet.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--kpp-border)] text-xs uppercase tracking-wider text-[var(--kpp-muted)]">
                  <th className="py-3.5 px-4 font-medium">Order</th>
                  <th className="py-3.5 px-4 font-medium">Customer</th>
                  <th className="py-3.5 px-4 font-medium">Payment</th>
                  <th className="py-3.5 px-4 font-medium">Total</th>
                  <th className="py-3.5 px-4 font-medium">Payment Status</th>
                  <th className="py-3.5 px-4 font-medium">Fulfillment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--kpp-border)] tabular-nums">
                {allOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[var(--kpp-bg)]/60">
                    <td className="py-3.5 px-4">
                      <p className="font-mono text-xs font-medium text-[var(--kpp-text)]">
                        {ord.trackingCode}
                      </p>
                      <p className="text-xs text-[var(--kpp-muted)]">{formatOrderDate(ord.createdAt)}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[var(--kpp-text)]">{ord.customerName}</p>
                      <p className="text-xs text-[var(--kpp-muted)]">
                        {ord.county} · {ord.customerPhone}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-xs uppercase font-medium text-[var(--kpp-text)]">
                        {ord.paymentMethod}
                      </p>
                      <p className="font-mono text-xs text-[var(--kpp-muted)]">{ord.paymentReference}</p>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[var(--kpp-text)]">
                      {formatKes(ord.totalKes)}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={ord.paymentStatus}
                        onChange={(e) =>
                          void updateOrderStatus(
                            ord.id,
                            ord.trackingCode,
                            ord.status,
                            e.target.value as PaymentStatus
                          )
                        }
                        className="px-2.5 py-1.5 text-xs bg-[var(--kpp-bg)] border border-[var(--kpp-border-strong)] rounded-md text-[var(--kpp-text)] cursor-pointer"
                      >
                        <option value="paid">Paid</option>
                        <option value="pending">Pending</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          void updateOrderStatus(
                            ord.id,
                            ord.trackingCode,
                            e.target.value as OrderStatus,
                            ord.paymentStatus
                          )
                        }
                        className="px-2.5 py-1.5 text-xs bg-[var(--kpp-bg)] border border-[var(--kpp-border-strong)] rounded-md text-[var(--kpp-text)] cursor-pointer"
                      >
                        <option value="placed">Placed</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="dispatched">Dispatched</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Inquiries */}
      {activeTab === 'inquiries' && (
        <div className="space-y-3">
          {inquiries.length === 0 ? (
            <div className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl p-12 text-center text-sm text-[var(--kpp-muted)]">
              No customer inquiries yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq.id}
                className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[var(--kpp-text)]">{inq.subject}</p>
                  <p className="text-xs text-[var(--kpp-muted)]">
                    {inq.name} ({inq.email}) · {formatOrderDate(inq.createdAt)}
                  </p>
                  <p className="text-sm text-[var(--kpp-text-secondary)] pt-1">{inq.message}</p>
                </div>
                {inq.status === 'open' ? (
                  <button
                    type="button"
                    onClick={() => void resolveInquiry(inq.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg cursor-pointer shrink-0"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Mark Resolved</span>
                  </button>
                ) : (
                  <span className="text-xs font-medium text-[var(--kpp-accent)] shrink-0">Resolved</span>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
}
