import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, X } from 'lucide-react';
import { saveQuoteToFirestore } from '../lib/firebase';

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuoteModal: React.FC<QuoteModalProps> = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [businessOrEvent, setBusinessOrEvent] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [categoryInterest, setCategoryInterest] = useState('Anarkali Dresses & Kalamkari Suits');
  const [quantityEstimate, setQuantityEstimate] = useState('15–30 pieces');
  const [gstRequired, setGstRequired] = useState(true);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setConfirmedId(null);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          businessOrEvent,
          phone,
          email,
          categoryInterest,
          quantityEstimate,
          gstRequired,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit inquiry.');
      await saveQuoteToFirestore(data.quote);
      setConfirmedId(data.quote.quoteId);
      setName('');
      setBusinessOrEvent('');
      setPhone('');
      setEmail('');
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send quote request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0D0D]/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg bg-[#F5F2EA] border border-[#E2DACA] rounded-sm p-6 sm:p-8 relative shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quote modal"
          className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center text-[#0D0D0D] hover:bg-[#EDE6D6] rounded-sm cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <p className="text-xs uppercase tracking-[0.18em] text-[#88663D] font-medium">
          Pedana Direct Atelier
        </p>
        <h2
          id="quote-modal-title"
          className="mt-1 font-serif-display text-2xl sm:text-3xl text-[#0D0D0D] font-medium"
        >
          Request a quote
        </h2>

        {confirmedId ? (
          <div className="mt-6 p-6 bg-[#FFFFFF] border border-[#157246]/35 rounded-sm space-y-3">
            <div className="flex items-center gap-2 text-[#157246] font-medium">
              <CheckCircle2 className="w-5 h-5" />
              <span>Thank you — Request #{confirmedId} received</span>
            </div>
            <p className="text-sm text-[#6B6257] leading-relaxed">
              Our Pedana merchandising team will share our curated wholesale lookbook and GST
              proforma invoice within 24 hours via email and WhatsApp.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-5 py-2.5 bg-[#0D0D0D] text-[#F5F2EA] text-xs font-medium rounded-sm cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div className="p-3 bg-[#BE2817]/10 border border-[#BE2817]/30 rounded-sm text-xs text-[#BE2817]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#0D0D0D] mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D0D0D] mb-1">
                  Boutique / Event
                </label>
                <input
                  type="text"
                  value={businessOrEvent}
                  onChange={(e) => setBusinessOrEvent(e.target.value)}
                  placeholder="Wedding / Store Name"
                  className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#0D0D0D] mb-1">
                  WhatsApp / Phone
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D0D0D] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#0D0D0D] mb-1">Collection</label>
                <select
                  value={categoryInterest}
                  onChange={(e) => setCategoryInterest(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
                >
                  <option>Anarkali Dresses & Kalamkari Suits</option>
                  <option>Pure Cotton Kurta & Palazzo Sets</option>
                  <option>Festive Lehenga & Sharara Dresses</option>
                  <option>Mixed Dress Boutique Assortment</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D0D0D] mb-1">
                  Estimated Pieces
                </label>
                <select
                  value={quantityEstimate}
                  onChange={(e) => setQuantityEstimate(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
                >
                  <option>10–15 pieces</option>
                  <option>15–30 pieces</option>
                  <option>30–100 pieces</option>
                  <option>100+ wholesale</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-[#0D0D0D] cursor-pointer">
              <input
                type="checkbox"
                checked={gstRequired}
                onChange={(e) => setGstRequired(e.target.checked)}
                className="accent-[#88663D]"
              />
              <span>Include B2B GST Invoice with dispatch</span>
            </label>

            <div>
              <label className="block text-xs font-medium text-[#0D0D0D] mb-1">Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred motifs, fabric weights, or delivery timeline..."
                className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#0D0D0D] text-[#F5F2EA] text-xs sm:text-sm font-medium rounded-sm hover:bg-[#88663D] transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Sending Inquiry...' : 'Submit Quote Request'}
            </button>
          </form>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
