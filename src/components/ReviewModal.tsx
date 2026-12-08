import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Star, X } from 'lucide-react';
import { saveReviewToFirestore } from '../lib/firebase';
import type { ReviewItem } from '../types/store';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitted: (review: ReviewItem) => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({ isOpen, onClose, onSubmitted }) => {
  const [author, setAuthor] = useState('');
  const [city, setCity] = useState('');
  const [purchasedItem, setPurchasedItem] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author, city, purchasedItem, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not post review.');
      await saveReviewToFirestore(data.review);
      onSubmitted(data.review);
      setAuthor('');
      setCity('');
      setPurchasedItem('');
      setComment('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit review.');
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
          aria-labelledby="review-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md bg-[#F5F2EA] border border-[#E2DACA] rounded-sm p-6 sm:p-8 relative shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close review modal"
          className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center text-[#0D0D0D] hover:bg-[#EDE6D6] rounded-sm cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <h2 id="review-modal-title" className="font-serif-display text-2xl text-[#0D0D0D] font-medium">
          Share your review
        </h2>
        <p className="mt-1 text-xs text-[#6B6257]">
          Tell other shoppers about the weave, drape, and fit of your Mahira Select order.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="p-3 bg-[#BE2817]/10 border border-[#BE2817]/30 rounded-sm text-xs text-[#BE2817]">
              {error}
            </div>
          )}

          <div>
            <span className="block text-xs font-medium text-[#0D0D0D] mb-1.5">Rating</span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= rating ? 'fill-[#CBA361] text-[#CBA361]' : 'text-[#DDD3BE]'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#0D0D0D] mb-1">Your Name</label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D0D0D] mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Hyderabad"
                className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#0D0D0D] mb-1">
              Piece Purchased
            </label>
            <input
              type="text"
              value={purchasedItem}
              onChange={(e) => setPurchasedItem(e.target.value)}
              placeholder="e.g. Ivory Chanderi Anarkali Dress"
              className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#0D0D0D] mb-1">Your Review</label>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm text-sm focus:outline-none focus:border-[#88663D]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-[#0D0D0D] text-[#F5F2EA] text-xs font-medium rounded-sm hover:bg-[#88663D] transition-colors cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Publishing...' : 'Submit Review'}
          </button>
        </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
