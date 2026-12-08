import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Eye, Heart, Plus } from 'lucide-react';
import type { Product } from '../types/store';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product, size?: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onSelect,
  onAddToCart,
}) => {
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product, product.sizes[0]);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col bg-[#FFFFFF] border border-[#E2DACA] rounded-sm overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(13,13,13,0.09)]"
    >
      {/* Product Image Stage */}
      <div
        onClick={() => onSelect(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(product);
          }
        }}
        aria-label={`View details for ${product.name}`}
        className="relative aspect-[3/4] w-full bg-[#EDE6D6] overflow-hidden cursor-pointer"
      >
        {!imgError ? (
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EDE6D6] to-[#DDD3BE]">
            <span className="font-serif-display text-2xl text-[#88663D] mb-2">M</span>
            <p className="text-xs text-[#6B6257] font-medium">{product.name}</p>
          </div>
        )}

        {/* Quiet Single Editorial Tag (Zero Pill Clusters) */}
        {discountPct > 0 ? (
          <span className="absolute top-3 left-3 px-2 py-0.5 bg-[#0D0D0D]/80 text-[#F6E2A8] text-[10px] font-medium tracking-[0.12em] uppercase">
            Save {discountPct}%
          </span>
        ) : product.isNew ? (
          <span className="absolute top-3 left-3 px-2 py-0.5 bg-[#0D0D0D]/80 text-[#F5F2EA] text-[10px] font-medium tracking-[0.12em] uppercase">
            New Edit
          </span>
        ) : null}

        {/* Wishlist Toggle Icon */}
        <motion.button
          whileTap={{ scale: 0.88 }}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={
            isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
          }
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#FFFFFF]/92 backdrop-blur-xs border border-[#E2DACA] flex items-center justify-center text-[#0D0D0D] hover:border-[#88663D] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors duration-200 ${
              isWishlisted ? 'fill-[#BE2817] text-[#BE2817]' : ''
            }`}
          />
        </motion.button>

        {/* Quick View Bar on Hover (Desktop) */}
        <div className="hidden sm:flex absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none group-hover:pointer-events-auto">
          <span className="w-full py-2 bg-[#0D0D0D]/88 backdrop-blur-xs text-[#F5F2EA] text-[11px] font-medium tracking-[0.12em] uppercase inline-flex items-center justify-center gap-1.5 rounded-sm">
            <Eye className="w-3.5 h-3.5 text-[#CBA361]" />
            <span>Quick View</span>
          </span>
        </div>
      </div>

      {/* Product Metadata & Aligned Price Baseline */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.1em] text-[#6B6257]">
            <span>{product.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.craftOrigin}</span>
          </div>
          <h3
            onClick={() => onSelect(product)}
            className="mt-1.5 text-[15px] sm:text-base font-medium text-[#0D0D0D] leading-snug line-clamp-2 cursor-pointer hover:text-[#88663D] transition-colors"
          >
            {product.name}
          </h3>
        </div>

        <div className="pt-3 border-t border-[#E2DACA]/70 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-[15px] font-semibold text-[#0D0D0D] tabular-nums">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.compareAtPrice && (
                <span className="text-xs text-[#6B6257] line-through tabular-nums">
                  ₹{product.compareAtPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#157246] font-medium mt-0.5">
              {product.freeShipping ? 'Free shipping' : 'Standard shipping'}
            </p>
          </div>

          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={handleQuickAdd}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              justAdded
                ? 'bg-[#157246] text-white'
                : 'bg-[#0D0D0D] text-[#F5F2EA] hover:bg-[#88663D]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
};
