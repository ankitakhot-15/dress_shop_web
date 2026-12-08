import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Minus, Plus, ShieldCheck, Star, Truck, X } from 'lucide-react';
import type { Product } from '../types/store';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, quantity: number) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || 'Free Size');
      setQuantity(1);
      setAddedFeedback(false);
    }
  }, [product]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) {
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
  }, [product, onClose]);

  const handleAdd = () => {
    if (!product) return;
    onAddToCart(product, selectedSize || product.sizes[0] || 'Free Size', quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 bg-[#0D0D0D]/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-4xl bg-[#F5F2EA] sm:rounded-sm border border-[#E2DACA] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center bg-[#FFFFFF]/90 border border-[#E2DACA] rounded-full text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-[#FFFFFF] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left Sticky Gallery */}
          <div className="bg-[#EDE6D6] aspect-[3/4] md:aspect-auto md:min-h-[520px] overflow-hidden">
            <motion.img
              initial={{ opacity: 0.85, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#88663D] font-medium">
                <span>{product.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{product.craftOrigin}</span>
              </div>

              <h2
                id="pdp-modal-title"
                className="mt-2 font-serif-display text-2xl sm:text-3xl text-[#0D0D0D] font-medium leading-tight"
              >
                {product.name}
              </h2>

              <div className="mt-3 flex items-center gap-4">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-semibold text-[#0D0D0D] tabular-nums">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                  {product.compareAtPrice && (
                    <span className="text-sm text-[#6B6257] line-through tabular-nums">
                      ₹{product.compareAtPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 text-xs text-[#6B6257]">
                  <Star className="w-3.5 h-3.5 text-[#CBA361] fill-current" />
                  <span className="font-medium text-[#0D0D0D] tabular-nums">{product.rating}</span>
                  <span>({product.reviewCount})</span>
                </div>
              </div>

              <p className="mt-4 text-sm text-[#0D0D0D]/80 leading-relaxed">
                {product.description}
              </p>

              {/* Size / Variant Selector */}
              <div className="mt-6">
                <span className="block text-xs uppercase tracking-[0.12em] text-[#6B6257] font-medium mb-2.5">
                  Select Size / Format
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <motion.button
                      key={size}
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer whitespace-nowrap ${
                        selectedSize === size
                          ? 'bg-[#0D0D0D] text-[#F5F2EA] border-[#0D0D0D]'
                          : 'bg-[#FFFFFF] text-[#0D0D0D] border-[#E2DACA] hover:border-[#88663D]'
                      }`}
                    >
                      {size}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Quantity & Add to Bag */}
              <div className="mt-6 flex items-center gap-3">
                <div className="inline-flex items-center border border-[#E2DACA] bg-[#FFFFFF] rounded-sm">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-11 flex items-center justify-center text-[#0D0D0D] hover:bg-[#EDE6D6] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-medium tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-11 flex items-center justify-center text-[#0D0D0D] hover:bg-[#EDE6D6] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handleAdd}
                  className={`flex-1 h-11 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    addedFeedback
                      ? 'bg-[#157246] text-white'
                      : 'bg-[#0D0D0D] text-[#F5F2EA] hover:bg-[#88663D]'
                  }`}
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <span>
                      Add to Bag · ₹{(product.price * quantity).toLocaleString('en-IN')}
                    </span>
                  )}
                </motion.button>
              </div>
            </div>

            {/* Fabric, Dimensions & Shipping Specifications */}
            <div className="pt-5 border-t border-[#E2DACA] space-y-2.5 text-xs text-[#6B6257]">
              <p>
                <strong className="text-[#0D0D0D] font-medium">Material:</strong> {product.fabric}
              </p>
              <p>
                <strong className="text-[#0D0D0D] font-medium">Dimensions:</strong>{' '}
                {product.lengthOrFit}
              </p>
              <p>
                <strong className="text-[#0D0D0D] font-medium">Care:</strong> {product.care}
              </p>
              <div className="pt-2 flex flex-wrap gap-4 text-[#157246] font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" />
                  Free delivery across India (₹499+)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  5% Prepaid privilege
                </span>
              </div>
            </div>
          </div>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
