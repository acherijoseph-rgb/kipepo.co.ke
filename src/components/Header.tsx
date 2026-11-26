import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ViewRoute } from '../types';
import { ThemeSwitcher } from './ThemeSwitcher';

function ButterflyMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="w-5 h-5 text-[var(--kpp-accent)] shrink-0"
      aria-hidden="true"
    >
      <path
        d="M12 12C9.5 6.5 3.5 4.5 2.5 8.5C1.8 11.2 5.5 13.5 9.5 13C6 14 4.5 17.5 6.5 19.5C8.5 21.5 11.5 18 12 14.5C12.5 18 15.5 21.5 17.5 19.5C19.5 17.5 18 14 14.5 13C18.5 13.5 22.2 11.2 21.5 8.5C20.5 4.5 14.5 6.5 12 12Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12 7V19" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function Header() {
  const { activeRoute, navigateTo, cartCount, setIsCartOpen, isAdmin } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; route: ViewRoute }[] = [
    { label: 'Shop', route: 'shop' },
    { label: 'Track Order', route: 'track' },
    { label: 'About', route: 'about' },
    { label: 'Contact', route: 'contact' },
    { label: isAdmin ? 'Admin' : 'Account', route: isAdmin ? 'admin' : 'account' },
  ];

  const handleNav = (route: ViewRoute) => {
    setMobileMenuOpen(false);
    if (route === 'shop') {
      navigateTo('shop', { category: 'All' });
    } else {
      navigateTo(route);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[var(--kpp-header-bg)] backdrop-blur-sm border-b border-[var(--kpp-border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-xl font-display font-medium tracking-tight text-[var(--kpp-text)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--kpp-accent)]"
        >
          <ButterflyMark />
          <span>Kipepeo</span>
        </button>

        {/* Zone 2: Concise Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--kpp-text-secondary)]"
        >
          {navItems.map((item) => {
            const isActive =
              activeRoute === item.route ||
              (item.route === 'account' && activeRoute === 'admin' && !isAdmin);
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--kpp-accent)] ${
                  isActive
                    ? 'text-[var(--kpp-accent)] border-[var(--kpp-accent)]'
                    : 'border-transparent hover:text-[var(--kpp-text)] hover:border-[var(--kpp-border-strong)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Switcher & Bag Action */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="hidden sm:flex items-center">
            <ThemeSwitcher variant="header" />
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kpp-accent)]"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bag ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2.5 text-[var(--kpp-text)] rounded-lg hover:bg-[var(--kpp-surface-alt)] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[var(--kpp-border)] bg-[var(--kpp-bg)] px-4 py-3 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNav(item.route)}
              className={`w-full text-left px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                activeRoute === item.route
                  ? 'bg-[var(--kpp-accent-soft)] text-[var(--kpp-accent)]'
                  : 'text-[var(--kpp-text-secondary)] hover:bg-[var(--kpp-surface-alt)] hover:text-[var(--kpp-text)]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[var(--kpp-border)]">
            <p className="text-xs text-[var(--kpp-muted)] px-1 mb-2">Theme</p>
            <ThemeSwitcher variant="surface" />
          </div>
        </div>
      )}
    </header>
  );
}
