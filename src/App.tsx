/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomeView } from './components/HomeView';
import { ShopView } from './components/ShopView';
import { ProductDetailView } from './components/ProductDetailView';
import { CheckoutView } from './components/CheckoutView';
import { TrackOrderView } from './components/TrackOrderView';
import { AccountView } from './components/AccountView';
import { AboutView, ContactView } from './components/AboutContactViews';
import { AdminDashboardView } from './components/AdminDashboardView';
import { StoreProvider, useStore } from './context/StoreContext';

function StorefrontShell() {
  const { activeRoute, toastMessage } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--kpp-bg)] text-[var(--kpp-text)] transition-colors duration-200">
      <Header />
      <main className="flex-1">
        {activeRoute === 'home' && <HomeView />}
        {activeRoute === 'shop' && <ShopView />}
        {activeRoute === 'product' && <ProductDetailView />}
        {activeRoute === 'checkout' && <CheckoutView />}
        {activeRoute === 'track' && <TrackOrderView />}
        {activeRoute === 'account' && <AccountView />}
        {activeRoute === 'about' && <AboutView />}
        {activeRoute === 'contact' && <ContactView />}
        {activeRoute === 'admin' && <AdminDashboardView />}
      </main>
      <Footer />
      <CartDrawer />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] text-xs font-medium shadow-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StorefrontShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
