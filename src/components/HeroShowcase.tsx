import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

interface HeroShowcaseProps {
  onNavigate: (
    sectionId: string,
    opts?: { category?: string; collection?: string },
  ) => void;
}

const HERO_SLIDES = [
  {
    id: 'slide-1',
    kicker: 'Pedana Atelier · Curated Indian Dresses',
    headline: 'Timeless dresses. Made for you.',
    copy: 'Hand-block printed Anarkali gowns, Kalamkari midi dresses, breathable kurta sets and festive lehengas crafted for effortless elegance.',
    primaryLabel: 'Shop dresses',
    primaryAction: { section: 'collection-explorer', category: 'all', collection: 'all' },
    secondaryLabel: 'New arrivals',
    secondaryAction: { section: 'new-arrivals', category: 'all', collection: 'new-arrivals' },
    image: '/src/assets/images/hero_dress_atelier_1796715713190.jpg',
    alt: 'Model wearing midnight indigo and gold hand-block printed Anarkali dress in heritage courtyard',
  },
  {
    id: 'slide-2',
    kicker: 'Festive Couture · Handcrafted Chanderi',
    headline: 'Crafted silhouettes. Worn every day.',
    copy: 'Sixteen-kali Anarkalis, Chanderi kurta lehenga sets and soft mulmul suit ensembles tailored to move with quiet grace.',
    primaryLabel: 'Explore Anarkalis',
    primaryAction: { section: 'collection-explorer', category: 'anarkali-dresses', collection: 'all' },
    secondaryLabel: 'Festive edit',
    secondaryAction: { section: 'collection-explorer', category: 'lehenga-dresses', collection: 'all' },
    image: '/src/assets/images/hero_festive_womenswear_1796715406880.jpg',
    alt: 'Model in ivory and antique gold Chanderi kurta lehenga dress set in sunlit courtyard',
  },
  {
    id: 'slide-3',
    kicker: 'The Kalamkari Edit · Natural Botanical Dyes',
    headline: 'Kalamkari. Drawn by hand.',
    copy: 'Every motif painted with a bamboo kalam and set in natural dyes onto breathable cotton dress sets, midi dresses and suit materials.',
    primaryLabel: 'Shop Kalamkari',
    primaryAction: { section: 'collection-explorer', category: 'kalamkari-suits', collection: 'all' },
    secondaryLabel: 'Dress materials',
    secondaryAction: { section: 'collection-explorer', category: 'dress-materials', collection: 'all' },
    image: '/src/assets/images/kalamkari_craft_atelier_1796714541471.jpg',
    alt: 'Pedana artisan hand-drawing botanical Kalamkari motif with bamboo kalam pen',
  },
];

function GoldCrestEmblem() {
  return (
    <svg
      viewBox="0 0 180 200"
      className="w-24 h-28 sm:w-32 sm:h-36 md:w-36 md:h-40 mx-auto drop-shadow-[0_10px_24px_rgba(0,0,0,0.65)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mahiraGoldGradHero" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F9E7B2" />
          <stop offset="45%" stopColor="#D4A857" />
          <stop offset="75%" stopColor="#A67B35" />
          <stop offset="100%" stopColor="#F0D48D" />
        </linearGradient>
        <radialGradient id="crestInnerBgHero" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#6D111C" />
          <stop offset="100%" stopColor="#2B0408" />
        </radialGradient>
      </defs>
      <path
        d="M90 12 L96 22 L106 16 L101 28 L79 28 L74 16 L84 22 Z"
        fill="url(#mahiraGoldGradHero)"
      />
      <circle cx="90" cy="9" r="3" fill="#F9E7B2" />
      <ellipse
        cx="90"
        cy="108"
        rx="60"
        ry="76"
        fill="url(#crestInnerBgHero)"
        stroke="url(#mahiraGoldGradHero)"
        strokeWidth="4.5"
      />
      <ellipse
        cx="90"
        cy="108"
        rx="52"
        ry="68"
        fill="none"
        stroke="url(#mahiraGoldGradHero)"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <path
        d="M30 82 C16 86, 16 106, 28 112 C14 118, 16 138, 32 142"
        fill="none"
        stroke="url(#mahiraGoldGradHero)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M150 82 C164 86, 164 106, 152 112 C166 118, 164 138, 148 142"
        fill="none"
        stroke="url(#mahiraGoldGradHero)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="24" cy="112" r="3.5" fill="#F6E2A8" />
      <circle cx="156" cy="112" r="3.5" fill="#F6E2A8" />
      <text
        x="90"
        y="130"
        textAnchor="middle"
        fill="url(#mahiraGoldGradHero)"
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: '74px',
          fontWeight: 600,
        }}
      >
        M
      </text>
    </svg>
  );
}

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({ onNavigate }) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [curtainOpen, setCurtainOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCurtainOpen(true);
    }, 1150);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!curtainOpen) return;
    const interval = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(interval);
  }, [curtainOpen]);

  const activeSlide = HERO_SLIDES[slideIdx];

  return (
    <section
      id="top"
      aria-label="Mahira Select Dress Campaign Hero"
      className="relative w-full h-[78svh] min-h-[500px] max-h-[760px] overflow-hidden bg-[#0D0D0D]"
    >
      {/* HD 3-Slide Dress Campaign Carousel */}
      <AnimatePresence mode="sync">
        <motion.div
          key={activeSlide.id}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 z-10"
        >
          <img
            src={activeSlide.image}
            alt={activeSlide.alt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0D0D0D]/88 via-[#0D0D0D]/45 to-[#0D0D0D]/15"
            aria-hidden="true"
          />
        </motion.div>
      </AnimatePresence>

      {/* Hero Editorial Copy & Controls */}
      <div className="relative z-20 max-w-7xl mx-auto h-full px-5 sm:px-8 flex flex-col justify-end pb-12 sm:pb-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={`copy-${activeSlide.id}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl"
          >
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#CBA361] font-medium mb-2.5">
              {activeSlide.kicker}
            </p>
            <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[3.75rem] leading-[1.06] text-[#F5F2EA] font-medium [text-wrap:balance]">
              {activeSlide.headline}
            </h1>
            <p className="mt-3.5 text-sm sm:text-base text-[#EDE6D6]/90 leading-relaxed max-w-lg">
              {activeSlide.copy}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() =>
                  onNavigate(activeSlide.primaryAction.section, {
                    category: activeSlide.primaryAction.category,
                    collection: activeSlide.primaryAction.collection,
                  })
                }
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#CBA361] text-[#0D0D0D] text-xs sm:text-sm font-medium rounded-sm hover:bg-[#DFBC7E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{activeSlide.primaryLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigate(activeSlide.secondaryAction.section, {
                    category: activeSlide.secondaryAction.category,
                    collection: activeSlide.secondaryAction.collection,
                  })
                }
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#0D0D0D]/55 border border-[#F5F2EA]/35 text-[#F5F2EA] text-xs sm:text-sm font-medium rounded-sm hover:border-[#CBA361] hover:text-[#CBA361] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{activeSlide.secondaryLabel}</span>
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Slider Navigation & Curtain Replay */}
        <div className="mt-8 pt-4 border-t border-[#FFFFFF]/15 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {HERO_SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(i)}
                aria-label={`View slide ${i + 1}: ${s.headline}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === slideIdx ? 'w-8 bg-[#CBA361]' : 'w-2.5 bg-[#FFFFFF]/40 hover:bg-[#FFFFFF]/70'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
              }
              aria-label="Previous campaign slide"
              className="w-8 h-8 flex items-center justify-center rounded-sm border border-[#FFFFFF]/25 text-[#F5F2EA] hover:border-[#CBA361] hover:text-[#CBA361] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
              aria-label="Next campaign slide"
              className="w-8 h-8 flex items-center justify-center rounded-sm border border-[#FFFFFF]/25 text-[#F5F2EA] hover:border-[#CBA361] hover:text-[#CBA361] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Crimson Silk-Velvet Curtain Reveal */}
      <div
        onClick={() => setCurtainOpen(true)}
        className={`absolute inset-0 z-30 flex cursor-pointer transition-opacity duration-500 ${
          curtainOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        aria-hidden={curtainOpen}
      >
        <div
          className="w-1/2 h-full velvet-curtain-left relative transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ transform: curtainOpen ? 'translateX(-102%)' : 'translateX(0%)' }}
        >
          <div className="absolute inset-0 velvet-sheen" />
        </div>
        <div
          className="w-1/2 h-full velvet-curtain-right relative transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ transform: curtainOpen ? 'translateX(102%)' : 'translateX(0%)' }}
        >
          <div className="absolute inset-0 velvet-sheen" />
        </div>

        <div
          className={`absolute inset-0 flex flex-col items-center justify-center px-4 text-center transition-all duration-700 ${
            curtainOpen ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
          }`}
        >
          <GoldCrestEmblem />
          <p className="mt-2 font-serif-display text-3xl sm:text-5xl tracking-[0.22em] font-semibold gold-foil-text pl-[0.22em]">
            MAHIRA
          </p>
          <div className="mt-1.5 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#CBA361]" />
            <span className="font-serif-display text-xs sm:text-base tracking-[0.42em] text-[#EBD197] pl-[0.42em]">
              SELECT
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#CBA361]" />
          </div>
          <span className="mt-5 px-5 py-2 bg-[#1A0508]/75 border border-[#CBA361]/60 text-[#F6E2A8] text-[11px] tracking-[0.18em] uppercase">
            Click to Enter Atelier
          </span>
        </div>
      </div>
    </section>
  );
};
