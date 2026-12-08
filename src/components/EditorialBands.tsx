import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Award, ShieldCheck, Sparkles, Star, Truck } from 'lucide-react';
import type { OccasionTag, Product, ReviewItem } from '../types/store';
import { ProductCard } from './ProductCard';

interface EditorialBandsProps {
  bestSellers: Product[];
  reviews: ReviewItem[];
  averageRating: number;
  totalReviews: number;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, size?: string) => void;
  onFilterCategory: (category: string, subCategory?: string) => void;
  onFilterOccasion: (occasion: OccasionTag) => void;
  onOpenQuote: () => void;
  onOpenReviewModal: () => void;
}

const TRUST_PILLARS = [
  {
    icon: Sparkles,
    title: 'Tailored dress silhouettes',
    description:
      'Anarkalis, midi dresses, and kurta sets cut for comfortable drape across every body type.',
  },
  {
    icon: Award,
    title: 'Quality and craftsmanship',
    description:
      'Selected for breathable handloom cottons, natural Pedana dyes, and clean finishing.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure prepaid checkout',
    description:
      'Safe online payments with 5% prepaid privilege alongside Cash on Delivery across India.',
  },
  {
    icon: Truck,
    title: 'Free shipping across India',
    description:
      'Complimentary pan-India doorstep delivery on every dress order, dispatched in 1–2 days.',
  },
];

const OCCASIONS: Array<{ id: OccasionTag; title: string; detail: string }> = [
  {
    id: 'festive',
    title: 'Festive',
    detail: 'For celebrations calling for Chanderi Anarkalis and gold-bordered kurta shararas.',
  },
  {
    id: 'wedding',
    title: 'Wedding',
    detail: 'Embroidered raw silk lehenga dresses and luminous Chanderi ensembles.',
  },
  {
    id: 'everyday',
    title: 'Everyday',
    detail: 'Breathable Pedana cotton midi dresses, flared maxis, and 2-piece kurta sets.',
  },
  {
    id: 'office',
    title: 'Work & Studio',
    detail: 'Crisp hand-block cotton suit sets and belted A-line dresses that hold all day.',
  },
];

const INSTAGRAM_LOOKBOOK = [
  {
    image: '/src/assets/images/hero_dress_atelier_1796715713190.jpg',
    caption: 'Midnight indigo & gold Anarkali dress',
    category: 'anarkali-dresses',
  },
  {
    image: '/src/assets/images/product_festive_sharara_dress_1796715715276.jpg',
    caption: 'Emerald silk kurta sharara ensemble',
    category: 'lehenga-dresses',
  },
  {
    image: '/src/assets/images/product_kalamkari_midi_dress_1796715714315.jpg',
    caption: 'Pedana Kalamkari belted cotton midi',
    category: 'midi-maxi',
  },
  {
    image: '/src/assets/images/product_cotton_maxi_dress_1796715714744.jpg',
    caption: 'Terracotta flared cotton maxi dress',
    category: 'midi-maxi',
  },
];

export const EditorialBands: React.FC<EditorialBandsProps> = ({
  bestSellers,
  reviews,
  averageRating,
  totalReviews,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onAddToCart,
  onFilterCategory,
  onFilterOccasion,
  onOpenQuote,
  onOpenReviewModal,
}) => {
  return (
    <>
      {/* 1. Crafted for Every Occasion — Dress Atelier Split */}
      <section className="bg-[#1A130C] text-[#F5F2EA]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="px-5 sm:px-8 lg:px-14 py-14 sm:py-20 flex flex-col justify-center"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-[#CBA361] font-medium">
              Mahira Select Dress Atelier
            </p>
            <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl lg:text-5xl leading-[1.1] font-medium [text-wrap:balance]">
              Crafted for every occasion
            </h2>
            <p className="mt-5 text-sm sm:text-base text-[#EDE6D6]/85 leading-relaxed max-w-lg">
              Mahira Select brings together contemporary dress silhouettes and timeless Indian
              craftsmanship. Every Anarkali, kurta set, and flared cotton dress is cut with
              attention to fabric, finish, and effortless movement.
            </p>
            <div className="mt-8">
              <button
                type="button"
                onClick={() => onFilterCategory('all')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#CBA361] text-[#0D0D0D] text-xs sm:text-sm font-medium rounded-sm hover:bg-[#DFBC7E] transition-colors cursor-pointer"
              >
                <span>Shop All Dresses</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          <div className="min-h-[340px] lg:min-h-[480px] bg-[#221A11] overflow-hidden">
            <img
              src="/src/assets/images/hero_festive_womenswear_1796715406880.jpg"
              alt="Ivory and gold Chanderi kurta lehenga dress ensemble in sunlit courtyard"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03]"
            />
          </div>
        </div>
      </section>

      {/* 2. 4-Column Service & Quality Strip */}
      <section className="bg-[#F5F2EA] border-b border-[#E2DACA] py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {TRUST_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.36, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="pt-4 border-t border-[#88663D]/30"
              >
                <Icon className="w-5 h-5 text-[#88663D] mb-3" />
                <h3 className="font-serif-display text-lg font-medium text-[#0D0D0D]">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#6B6257] leading-relaxed">
                  {pillar.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. Best Sellers Rail on Sand (#EDE6D6) */}
      {bestSellers.length > 0 && (
        <section
          id="best-sellers"
          className="bg-[#EDE6D6] border-b border-[#E2DACA] py-14 sm:py-16 scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-serif-display text-2xl sm:text-3xl lg:text-4xl text-[#0D0D0D] font-medium">
                  Best Sellers
                </h2>
                <p className="mt-1 text-sm text-[#6B6257]">
                  The dresses and suit sets our customers reach for most.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {bestSellers.slice(0, 4).map((product) => (
                <ProductCard
                  key={`best-${product.id}`}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onSelect={onSelectProduct}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Loved on Google — Verified Customer Reviews + Write a Review */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-serif-display text-2xl sm:text-3xl lg:text-4xl text-[#0D0D0D] font-medium">
              Loved on Google
            </h2>
            <p className="mt-1 text-sm text-[#6B6257]">
              What customers say once their dress order arrives, published exactly as they wrote it.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-[#0D0D0D]">
              <div
                className="flex items-center text-[#CBA361]"
                aria-label={`${averageRating} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="font-semibold tabular-nums">{averageRating.toFixed(1)}</span>
              <span className="text-[#6B6257] text-xs tabular-nums">({totalReviews} reviews)</span>
            </div>
            <button
              type="button"
              onClick={onOpenReviewModal}
              className="px-4 py-2 border border-[#0D0D0D] text-[#0D0D0D] text-xs font-medium rounded-sm hover:bg-[#0D0D0D] hover:text-[#F5F2EA] transition-colors cursor-pointer whitespace-nowrap"
            >
              Write a review
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.slice(0, 3).map((rev, idx) => (
            <motion.blockquote
              key={rev.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.36, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="p-6 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm flex flex-col justify-between gap-4 hover:shadow-[0_10px_28px_rgba(13,13,13,0.06)] transition-shadow duration-200"
            >
              <div>
                <div className="flex items-center gap-1 text-[#CBA361] mb-3">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-[#0D0D0D] leading-relaxed">“{rev.comment}”</p>
              </div>

              <footer className="pt-4 border-t border-[#E2DACA]/70">
                <p className="text-sm font-medium text-[#0D0D0D]">
                  {rev.author} · <span className="text-[#6B6257] font-normal">{rev.city}</span>
                </p>
                <p className="mt-0.5 text-xs text-[#88663D] truncate">{rev.purchasedItem}</p>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </section>

      {/* 5. Shop by Occasion */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-14 sm:pb-16">
        <div className="mb-8">
          <h2 className="font-serif-display text-2xl sm:text-3xl lg:text-4xl text-[#0D0D0D] font-medium">
            Shop by occasion
          </h2>
          <p className="mt-1 text-sm text-[#6B6257]">
            Start from the moment you are dressing for.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {OCCASIONS.map((occ, index) => (
            <motion.button
              key={occ.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.36, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
              type="button"
              onClick={() => onFilterOccasion(occ.id)}
              className="group text-left p-6 bg-[#FFFFFF] border border-[#E2DACA] rounded-sm hover:border-[#88663D] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(13,13,13,0.06)] cursor-pointer flex flex-col justify-between gap-5"
            >
              <div>
                <span className="text-xs font-medium text-[#88663D] tabular-nums">
                  0{index + 1}.
                </span>
                <h3 className="mt-2 font-serif-display text-xl font-medium text-[#0D0D0D] group-hover:text-[#88663D] transition-colors">
                  {occ.title}
                </h3>
                <p className="mt-2 text-sm text-[#6B6257] leading-relaxed">{occ.detail}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D0D0D] group-hover:text-[#88663D]">
                <span>Shop now</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* 6. The Kalamkari Dress Edit — Drawn by hand, worn every day */}
      <section id="kalamkari-story" className="bg-[#1A130C] text-[#F5F2EA] scroll-mt-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="px-5 sm:px-8 lg:px-14 py-14 sm:py-20 flex flex-col justify-center"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-[#CBA361] font-medium">
              The Kalamkari Dress Edit
            </p>
            <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl lg:text-5xl leading-[1.1] font-medium [text-wrap:balance]">
              Drawn by hand, worn every day
            </h2>
            <p className="mt-5 text-sm sm:text-base text-[#EDE6D6]/85 leading-relaxed max-w-lg">
              Kalamkari takes its name from the bamboo pen used to draw it. Our Pedana workshop
              brings those botanical motifs onto tailored midi dresses, 3-piece suit sets, and
              breathable kurta ensembles made for everyday life.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#CBA361]">
              <button
                type="button"
                onClick={() => onFilterCategory('midi-maxi', 'kalamkari')}
                className="hover:underline cursor-pointer"
              >
                Kalamkari Midi Dresses
              </button>
              <button
                type="button"
                onClick={() => onFilterCategory('kalamkari-suits')}
                className="hover:underline cursor-pointer"
              >
                Kalamkari 3-Piece Suits
              </button>
              <button
                type="button"
                onClick={() => onFilterCategory('kurta-sets')}
                className="hover:underline cursor-pointer"
              >
                Kurti & Palazzo Sets
              </button>
              <button
                type="button"
                onClick={() => onFilterCategory('dress-materials')}
                className="hover:underline cursor-pointer"
              >
                Dress Materials
              </button>
            </div>
            <div className="mt-7">
              <button
                type="button"
                onClick={() => onFilterCategory('kalamkari-suits')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#CBA361] text-[#0D0D0D] text-xs sm:text-sm font-medium rounded-sm hover:bg-[#DFBC7E] transition-colors cursor-pointer"
              >
                <span>Shop Kalamkari Dresses</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          <div className="min-h-[340px] lg:min-h-[500px] bg-[#221A11] overflow-hidden">
            <img
              src="/src/assets/images/kalamkari_craft_atelier_1796714541471.jpg"
              alt="Pedana artisan hand-drawing Kalamkari motif on cotton dress fabric"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03]"
            />
          </div>
        </div>
      </section>

      {/* 7. Our Story — The Mahira Select Story */}
      <section
        id="our-story"
        className="bg-[#0D0D0D] text-[#F5F2EA] border-t border-[#FFFFFF]/10 scroll-mt-16"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-stretch">
          <div className="min-h-[340px] lg:min-h-[480px] bg-[#221A11] overflow-hidden order-2 lg:order-1">
            <img
              src="/src/assets/images/editorial_mahira_story_loom_1796715407493.jpg"
              alt="Sunlit Pedana textile studio with folded Kalamkari cotton dress fabrics"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03]"
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="px-5 sm:px-8 lg:px-14 py-14 sm:py-20 flex flex-col justify-center order-1 lg:order-2"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-[#CBA361] font-medium">
              Our Story · Pedana, Andhra Pradesh
            </p>
            <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl lg:text-5xl leading-[1.1] font-medium [text-wrap:balance]">
              The Mahira Select story
            </h2>
            <p className="mt-5 text-sm sm:text-base text-[#EDE6D6]/85 leading-relaxed max-w-lg">
              Mahira Select is a fashion house operated by Mahira Enterprisess in Pedana, built
              around a simple idea: good clothing should feel considered without being complicated.
              From everyday breathable cotton kurtis and Anarkali gowns to hand-drawn Kalamkari
              dress sets, every garment is finished for lasting comfort.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={onOpenQuote}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#CBA361] text-[#0D0D0D] text-xs sm:text-sm font-medium rounded-sm hover:bg-[#DFBC7E] transition-colors cursor-pointer"
              >
                <span>Bulk & Boutique Quotes</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 8. Follow Our Story On Instagram (@mahiraselect HD Dress Lookbook) */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#88663D] font-medium">
              @mahiraselect
            </p>
            <h2 className="mt-1 font-serif-display text-2xl sm:text-3xl lg:text-4xl text-[#0D0D0D] font-medium">
              Follow Our Story On Instagram
            </h2>
            <p className="mt-1 text-sm text-[#6B6257]">
              New dress arrivals, styling reels, and a look behind the scenes in Pedana.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {INSTAGRAM_LOOKBOOK.map((tile, idx) => (
            <motion.button
              key={tile.caption}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.36, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              whileTap={{ scale: 0.985 }}
              type="button"
              onClick={() => onFilterCategory(tile.category)}
              className="group relative aspect-[3/4] bg-[#EDE6D6] rounded-sm overflow-hidden border border-[#E2DACA] cursor-pointer text-left"
            >
              <img
                src={tile.image}
                alt={tile.caption}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
              <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-[#0D0D0D]/80 via-[#0D0D0D]/35 to-transparent">
                <p className="text-xs text-[#F5F2EA] font-medium leading-snug">{tile.caption}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>
    </>
  );
};
