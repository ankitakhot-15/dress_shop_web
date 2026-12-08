import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { saveNewsletterToFirestore } from '../lib/firebase';

interface FooterProps {
  onNavigate: (
    sectionId: string,
    opts?: { category?: string; subCategory?: string; collection?: string; saleOnly?: boolean },
  ) => void;
  onOpenOrderTracker: () => void;
  onOpenQuote: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenOrderTracker,
  onOpenQuote,
}) => {
  const [email, setEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not subscribe.');
      await saveNewsletterToFirestore(email.trim().toLowerCase());
      setStatusMessage(data.message);
      setEmail('');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Subscription failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#0D0D0D] text-[#EDE6D6]">
      {/* Newsletter Strip */}
      <div className="border-b border-[#FFFFFF]/10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[#CBA361] font-medium">
              Atelier Dispatch
            </p>
            <h2 className="mt-2 font-serif-display text-2xl sm:text-3xl text-[#F5F2EA] font-medium">
              Be the first to discover the next edit
            </h2>
            <p className="mt-1.5 text-xs text-[#EDE6D6]/70">
              New dress arrivals, curated edits and special offers, delivered occasionally.
            </p>
          </div>

          <div className="lg:col-span-6">
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for new collection updates"
                className="flex-1 px-4 py-3 bg-[#1C1C1C] border border-[#FFFFFF]/15 rounded-sm text-sm text-[#F5F2EA] placeholder:text-[#EDE6D6]/50 focus:outline-none focus:border-[#CBA361]"
              />
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#CBA361] text-[#0D0D0D] text-xs sm:text-sm font-medium rounded-sm hover:bg-[#DFBC7E] transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <span>{submitting ? 'Joining...' : 'Join the list'}</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </form>
            {statusMessage && (
              <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-[#CBA361]">
                <Check className="w-3.5 h-3.5" />
                <span>{statusMessage}</span>
              </p>
            )}
          </div>
        </motion.div>
      </div>

      {/* 4-Column Storefront Directory — Dresses Only */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
        <div>
          <h3 className="font-serif-display text-lg text-[#F5F2EA] font-medium mb-4">Shop Dresses</h3>
          <ul className="space-y-2.5 text-[#EDE6D6]/75 text-xs sm:text-sm">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('collection-explorer', { category: 'anarkali-dresses' })}
                className="hover:text-[#CBA361] transition-colors cursor-pointer"
              >
                Anarkali Dresses
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('collection-explorer', { category: 'midi-maxi' })}
                className="hover:text-[#CBA361] transition-colors cursor-pointer"
              >
                Midi & Maxi Dresses
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('collection-explorer', { category: 'kalamkari-suits' })}
                className="hover:text-[#CBA361] transition-colors cursor-pointer"
              >
                Kalamkari Suit Sets
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('collection-explorer', { category: 'kurta-sets' })}
                className="hover:text-[#CBA361] transition-colors cursor-pointer"
              >
                Kurta & Palazzo Sets
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('collection-explorer', { category: 'lehenga-dresses' })}
                className="hover:text-[#CBA361] transition-colors cursor-pointer"
              >
                Festive Lehengas & Shararas
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif-display text-lg text-[#F5F2EA] font-medium mb-4">Help</h3>
          <ul className="space-y-2.5 text-[#EDE6D6]/75 text-xs sm:text-sm">
            <li>
              <button
                type="button"
                onClick={onOpenOrderTracker}
                className="hover:text-[#CBA361] transition-colors cursor-pointer"
              >
                Track an Order
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenQuote}
                className="hover:text-[#CBA361] transition-colors cursor-pointer"
              >
                Bulk & Boutique Quotes
              </button>
            </li>
            <li>
              <span className="text-[#EDE6D6]/65">Pan-India Shipping (3–7 days)</span>
            </li>
            <li>
              <span className="text-[#EDE6D6]/65">Prepaid 5% Privilege & COD</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif-display text-lg text-[#F5F2EA] font-medium mb-4">Company</h3>
          <ul className="space-y-2.5 text-[#EDE6D6]/75 text-xs sm:text-sm">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('our-story')}
                className="hover:text-[#CBA361] transition-colors cursor-pointer"
              >
                The Mahira Select Story
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() =>
                  onNavigate('kalamkari-story', { category: 'kalamkari-suits' })
                }
                className="hover:text-[#CBA361] transition-colors cursor-pointer"
              >
                Pedana Kalamkari Heritage
              </button>
            </li>
            <li>
              <span className="text-[#EDE6D6]/65">Operated by Mahira Enterprisess</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif-display text-lg text-[#F5F2EA] font-medium mb-4">Contact</h3>
          <ul className="space-y-2.5 text-[#EDE6D6]/75 text-xs sm:text-sm">
            <li>Pedana, Krishna District, Andhra Pradesh</li>
            <li>support@mahiraselect.com</li>
            <li className="tabular-nums">+91 95022 08402</li>
          </ul>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-[#FFFFFF]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#EDE6D6]/55">
          <span>
            © {new Date().getFullYear()} Mahira Select · Mahira Enterprisess. All rights reserved.
          </span>
          <span>Pedana, Andhra Pradesh · Handcrafted Indian Dresses</span>
        </div>
      </div>
    </footer>
  );
};
