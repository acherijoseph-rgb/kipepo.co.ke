import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ThemeSwitcher } from './ThemeSwitcher';

export function Footer() {
  const { navigateTo } = useStore();

  return (
    <footer className="border-t border-[var(--kpp-footer-border)] bg-[var(--kpp-footer-bg)] text-[var(--kpp-footer-text)] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3">
            <p className="font-display text-2xl font-medium text-[var(--kpp-footer-text)]">
              Kipepeo.co.ke
            </p>
            <p className="text-sm text-[var(--kpp-footer-muted)] leading-relaxed max-w-sm">
              A modern Kenyan marketplace bringing curated fashion, skincare, audio electronics,
              footwear, and artisanal homeware to your doorstep across all 47 counties.
            </p>
            <div className="pt-2">
              <a
                href="https://wa.me/254700123456?text=Hello%20Kipepeo%2C%20I%20would%20like%20assistance%20with%20an%20order."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white text-[#141413] rounded-lg hover:bg-white/90 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                <span>WhatsApp Support</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--kpp-footer-text)]">
              Storefront
            </h4>
            <ul className="space-y-2 text-sm text-[var(--kpp-footer-muted)]">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('shop', { category: 'All' })}
                  className="hover:text-white cursor-pointer"
                >
                  Shop All
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('shop', { category: 'Fashion & Accessories' })}
                  className="hover:text-white cursor-pointer"
                >
                  Fashion &amp; Accessories
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('shop', { category: 'Beauty & Skincare' })}
                  className="hover:text-white cursor-pointer"
                >
                  Beauty &amp; Skincare
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('shop', { category: 'Electronics & Audio' })}
                  className="hover:text-white cursor-pointer"
                >
                  Electronics &amp; Audio
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--kpp-footer-text)]">
              Customer Care
            </h4>
            <ul className="space-y-2 text-sm text-[var(--kpp-footer-muted)]">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('track')}
                  className="hover:text-white cursor-pointer"
                >
                  Track Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('account')}
                  className="hover:text-white cursor-pointer"
                >
                  My Account
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('about')}
                  className="hover:text-white cursor-pointer"
                >
                  About Kipepeo
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('contact')}
                  className="hover:text-white cursor-pointer"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--kpp-footer-text)]">
              Nairobi Dispatch Hub
            </h4>
            <p className="text-sm text-[var(--kpp-footer-muted)] leading-relaxed">
              Westlands Commercial Centre, Ring Road Westlands, Nairobi, Kenya
            </p>
            <p className="text-xs text-[var(--kpp-footer-muted)] tabular-nums">
              Mon – Sat · 8:30 AM – 6:30 PM EAT
            </p>
            <p className="text-xs text-[var(--kpp-footer-muted)]">
              Payments: M-Pesa Express · Visa · Mastercard
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--kpp-footer-border)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--kpp-footer-muted)]">Store Theme</p>
            <ThemeSwitcher variant="footer" />
          </div>
          <div className="text-xs text-[var(--kpp-footer-muted)] lg:text-right space-y-1">
            <p>© {new Date().getFullYear()} Kipepeo.co.ke. All rights reserved.</p>
            <p>Serving Nairobi, Mombasa, Kisumu, Nakuru &amp; all 47 Counties</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
