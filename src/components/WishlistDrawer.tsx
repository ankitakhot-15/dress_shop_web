import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Plus, Trash2, X } from 'lucide-react';
import type { Product } from '../types/store';

interface WishlistDrawerProps {
  isOpen: boolean;
  items: Product[];
  onClose: () => void;
  onRemove: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onMoveToBag: (product: Product) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onRemove,
  onSelectProduct,
  onMoveToBag,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#0D0D0D]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Saved Wishlist"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md h-full bg-[#F5F2EA] border-l border-[#E2DACA] flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
        <div className="px-6 py-4 bg-[#FFFFFF] border-b border-[#E2DACA] flex items-center justify-between">
          <h2 className="font-serif-display text-xl text-[#0D0D0D] font-medium">
            Saved pieces ({items.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-9 h-9 flex items-center justify-center text-[#0D0D0D] hover:bg-[#EDE6D6] rounded-sm cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <Heart className="w-9 h-9 text-[#88663D] mx-auto mb-3 opacity-80" />
              <h3 className="font-serif-display text-xl text-[#0D0D0D]">No saved pieces yet</h3>
              <p className="mt-2 text-sm text-[#6B6257] max-w-xs mx-auto">
                Tap the heart icon on any Anarkali dress, Kalamkari suit, or kurta set to save it
                here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((product) => (
                <div
                  key={product.id}
                  className="flex gap-4 p-3.5 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    onClick={() => {
                      onClose();
                      onSelectProduct(product);
                    }}
                    className="w-20 h-24 object-cover object-top bg-[#EDE6D6] rounded-sm shrink-0 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#6B6257]">
                        {product.categoryLabel}
                      </p>
                      <h4
                        onClick={() => {
                          onClose();
                          onSelectProduct(product);
                        }}
                        className="mt-0.5 text-sm font-medium text-[#0D0D0D] line-clamp-2 cursor-pointer hover:text-[#88663D]"
                      >
                        {product.name}
                      </h4>
                      <p className="mt-1 text-sm font-semibold text-[#0D0D0D] tabular-nums">
                        ₹{product.price.toLocaleString('en-IN')}
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onMoveToBag(product)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0D0D0D] text-[#F5F2EA] text-xs font-medium rounded-sm hover:bg-[#88663D] transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Move to Bag</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="text-[#6B6257] hover:text-[#BE2817] cursor-pointer p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
