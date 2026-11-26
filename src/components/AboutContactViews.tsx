import React, { useEffect, useState } from 'react';
import { ArrowRight, Clock, MapPin, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/seedProducts';
import { useStore } from '../context/StoreContext';
import { ProductImage } from './ProductImage';

export function AboutView() {
  const { navigateTo } = useStore();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--kpp-accent)]">
            About Kipepeo.co.ke
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-normal text-[var(--kpp-text)] leading-tight [text-wrap:balance]">
            Curated Kenyan retail, built on trust
          </h1>
          <p className="text-base text-[var(--kpp-text-secondary)] leading-relaxed">
            Kipepeo began in Nairobi with a simple goal: bring fashion, botanical beauty, studio
            audio, footwear, and crafted homeware into one dependable online destination where
            every listing is verified and priced transparently in Kenyan Shillings.
          </p>
          <p className="text-sm text-[var(--kpp-text-secondary)] leading-relaxed">
            Whether you are ordering from Westlands, Nyali, Milimani, or Eldoret, every order is
            inspected at our Nairobi hub, paid effortlessly via Safaricom M-Pesa or card, and
            tracked straight to your door.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigateTo('shop', { category: 'All' })}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] transition-colors cursor-pointer"
            >
              <span>Browse the Store</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-[var(--kpp-surface-alt)] border border-[var(--kpp-border)]">
            <ProductImage
              src={HERO_IMAGE_URL}
              alt="Kipepeo Nairobi studio curation"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-[var(--kpp-border)]">
        <div className="space-y-2">
          <Truck className="w-5 h-5 text-[var(--kpp-accent)]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[var(--kpp-text)]">47-County Coverage</h2>
          <p className="text-sm text-[var(--kpp-text-secondary)] leading-relaxed">
            Same-day rider dispatch inside Nairobi and Kiambu, and 1–2 business day courier
            delivery across Mombasa, Kisumu, Nakuru, and regional towns.
          </p>
        </div>
        <div className="space-y-2">
          <ShieldCheck className="w-5 h-5 text-[var(--kpp-accent)]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[var(--kpp-text)]">Authentic Inventory</h2>
          <p className="text-sm text-[var(--kpp-text-secondary)] leading-relaxed">
            We partner directly with Kenyan makers and verified brand distributors—zero knockoffs
            and clear 7-day return coverage.
          </p>
        </div>
        <div className="space-y-2">
          <MessageCircle className="w-5 h-5 text-[var(--kpp-accent)]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[var(--kpp-text)]">Human Support</h2>
          <p className="text-sm text-[var(--kpp-text-secondary)] leading-relaxed">
            Reach our Nairobi customer care desk directly on WhatsApp for sizing advice, bulk
            gifting, or real-time rider coordination.
          </p>
        </div>
      </div>
    </section>
  );
}

export function ContactView() {
  const { user, signInWithGoogle, submitInquiry } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!user) {
      setErrorMsg('Please sign in with Google to submit a web inquiry, or message us on WhatsApp.');
      return;
    }
    if (message.trim().length < 10) {
      setErrorMsg('Please enter a message of at least 10 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await submitInquiry({ name, email, subject, message });
      setSubmitted(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-[var(--kpp-bg)] border border-[var(--kpp-border-strong)] rounded-lg text-[var(--kpp-text)] placeholder:text-[var(--kpp-muted)] focus:outline-none focus:border-[var(--kpp-accent)]';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--kpp-accent)]">
              Customer Care
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-normal text-[var(--kpp-text)]">
              Contact Kipepeo
            </h1>
            <p className="text-sm text-[var(--kpp-text-secondary)] leading-relaxed">
              Have a question about sizing, M-Pesa confirmation, or same-day Nairobi courier
              timing? Reach us instantly on WhatsApp or leave a note for our team.
            </p>
          </div>

          <div className="bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-xl p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-[var(--kpp-accent)] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[var(--kpp-text)]">Nairobi Dispatch Hub</p>
                <p className="text-xs text-[var(--kpp-text-secondary)] mt-0.5">
                  Westlands Commercial Centre, Ring Road Westlands, Nairobi
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <Clock className="w-5 h-5 text-[var(--kpp-accent)] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[var(--kpp-text)]">Support Hours</p>
                <p className="text-xs text-[var(--kpp-text-secondary)] mt-0.5">
                  Monday – Saturday · 8:30 AM – 6:30 PM EAT
                </p>
              </div>
            </div>
            <div className="pt-2">
              <a
                href="https://wa.me/254700123456?text=Hello%20Kipepeo.co.ke%20Support%2C%20I%20need%20help%20with..."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium bg-[#15803D] text-white rounded-lg hover:bg-[#166534] transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[var(--kpp-surface)] border border-[var(--kpp-border)] rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-normal text-[var(--kpp-text)] mb-6">
            Send a Message
          </h2>

          {!user && (
            <div className="mb-6 p-4 rounded-xl bg-[var(--kpp-bg)] border border-[var(--kpp-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[var(--kpp-text-secondary)]">
                Sign in with Google to send an inquiry tracked in your account.
              </p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="px-4 py-2 text-xs font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg whitespace-nowrap cursor-pointer"
              >
                Sign in with Google
              </button>
            </div>
          )}

          {submitted && (
            <div className="mb-6 p-4 rounded-xl bg-[var(--kpp-accent-soft)] border border-[var(--kpp-accent)]/30 text-xs text-[var(--kpp-accent)] font-medium">
              Thank you—your inquiry has been logged and our Nairobi team will respond via email.
            </div>
          )}

          {errorMsg && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-700 dark:text-red-400">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1.5">Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1.5">Subject</label>
              <input
                type="text"
                required
                minLength={3}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Order inquiry, sizing, or corporate gifting"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--kpp-text-secondary)] mb-1.5">Message</label>
              <textarea
                rows={4}
                required
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can help..."
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={submitting || !user}
              className="px-6 py-3 text-sm font-medium bg-[var(--kpp-accent)] text-[var(--kpp-accent-fg)] rounded-lg hover:bg-[var(--kpp-accent-hover)] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
