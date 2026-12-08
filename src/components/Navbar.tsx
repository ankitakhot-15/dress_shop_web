import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  wishlistCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenTracker: () => void;
  onOpenQuote: () => void;
  onNavigate: (
    sectionId: string,
    opts?: { category?: string; subCategory?: string; collection?: string; saleOnly?: boolean },
  ) => void;
}

type MegaKey = 'dresses' | 'kalamkari' | null;

const MEGA_MENUS: Record<
  Exclude<MegaKey, null>,
  {
    title: string;
    description: string;
    image: string;
    category: string;
    columns: Array<{
      heading: string;
      links: Array<{ label: string; category: string; subCategory?: string }>;
    }>;
  }
> = {
  dresses: {
    title: 'Shop all Dresses',
    description:
      'Tailored Anarkali gowns, breathable Kalamkari midi dresses, kurta sets and festive lehengas.',
    image: '/src/assets/images/product_anarkali_dress_ivory_1796715715588.jpg',
    category: 'all',
    columns: [
      {
        heading: 'Anarkali & Gowns',
        links: [
          { label: 'Chanderi Anarkali Dresses', category: 'anarkali-dresses', subCategory: 'chanderi' },
          { label: 'Festive Anarkali Sets', category: 'anarkali-dresses', subCategory: 'festive' },
          { label: 'Kalamkari Midi Dresses', category: 'midi-maxi', subCategory: 'midi' },
          { label: 'Flared Cotton Maxi Dresses', category: 'midi-maxi', subCategory: 'maxi' },
        ],
      },
      {
        heading: 'Kurta & Suit Sets',
        links: [
          { label: 'Kurta & Palazzo Dress Sets', category: 'kurta-sets', subCategory: 'palazzo' },
          { label: 'Kurta & Pant Dress Sets', category: 'kurta-sets', subCategory: 'pant' },
          { label: '3-Piece Kalamkari Suits', category: 'kalamkari-suits' },
          { label: 'Sharara & Lehenga Dresses', category: 'lehenga-dresses' },
        ],
      },
      {
        heading: 'Dress Materials',
        links: [
          { label: 'Unstitched Kalamkari Sets', category: 'dress-materials' },
          { label: 'Dress & Dupatta Material', category: 'dress-materials', subCategory: 'dupatta' },
        ],
      },
    ],
  },
  kalamkari: {
    title: 'Shop Kalamkari Dresses',
    description: 'Hand-drawn and block-printed Pedana cotton dresses, suit sets and unstitched materials.',
    image: '/src/assets/images/kalamkari_craft_atelier_1796714541471.jpg',
    category: 'kalamkari-suits',
    columns: [
      {
        heading: 'Ready-to-Wear Kalamkari',
        links: [
          { label: 'Kalamkari Midi Dresses', category: 'midi-maxi', subCategory: 'kalamkari' },
          { label: 'Kalamkari 3-Piece Suit Sets', category: 'kalamkari-suits' },
          { label: 'Kalamkari Kurti & Palazzo Sets', category: 'kurta-sets' },
        ],
      },
      {
        heading: 'Unstitched Kalamkari',
        links: [
          { label: 'Kalamkari Dress Materials', category: 'dress-materials' },
          { label: 'Kurti & Dupatta Materials', category: 'dress-materials', subCategory: 'dupatta' },
        ],
      },
    ],
  },
};

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  wishlistCount,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenWishlist,
  onOpenTracker,
  onOpenQuote,
  onNavigate,
}) => {
  const [activeMega, setActiveMega] = useState<MegaKey>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<MegaKey>('dresses');
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveMega(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMega(null);
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleLinkAction = (
    sectionId: string,
    opts?: { category?: string; subCategory?: string; collection?: string; saleOnly?: boolean },
  ) => {
    setActiveMega(null);
    setMobileMenuOpen(false);
    onNavigate(sectionId, opts);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    onNavigate('collection-explorer', {});
  };

  return (
    <div ref={headerRef} className="relative z-40">
      {/* Slim Non-Sticky Announcement Bar */}
      {showAnnouncement && (
        <div className="bg-[#0D0D0D] text-[#EDE6D6] text-[11px] sm:text-xs border-b border-[#FFFFFF]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 h-9 flex items-center justify-between gap-4">
            <p className="truncate font-normal">
              Free shipping on every dress order across India · Prepaid 5% privilege
            </p>
            <div className="hidden md:flex items-center gap-5 shrink-0 text-[#EDE6D6]/85">
              <span className="tabular-nums">WhatsApp +91 95022 08402</span>
              <button
                type="button"
                onClick={onOpenQuote}
                className="hover:text-[#CBA361] transition-colors cursor-pointer whitespace-nowrap"
              >
                Bulk Orders
              </button>
              <button
                type="button"
                onClick={onOpenTracker}
                className="hover:text-[#CBA361] transition-colors cursor-pointer whitespace-nowrap"
              >
                Track Order
              </button>
              <button
                type="button"
                onClick={() => setShowAnnouncement(false)}
                aria-label="Dismiss announcement"
                className="text-[#EDE6D6]/60 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Sticky App Bar */}
      <header
        className="sticky top-0 z-40 bg-[#F5F2EA]/95 backdrop-blur-md border-b border-[#E2DACA]"
        onMouseLeave={() => setActiveMega(null)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-4 lg:gap-8">
          {/* Brand Logo */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleLinkAction('top', { category: 'all', collection: 'all', saleOnly: false });
            }}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <span className="w-7 h-7 rounded-full bg-[#680E19] border border-[#CBA361] flex items-center justify-center font-serif-display text-xs font-semibold text-[#F6E2A8]">
              M
            </span>
            <span className="font-serif-display text-base sm:text-lg font-semibold tracking-[0.12em] text-[#0D0D0D] group-hover:text-[#88663D] transition-colors">
              MAHIRA SELECT
            </span>
          </a>

          {/* Primary Desktop Navigation — Dresses Only */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-7 text-[13px] font-medium text-[#0D0D0D]/80"
          >
            <button
              type="button"
              onClick={() =>
                handleLinkAction('top', { category: 'all', collection: 'all', saleOnly: false })
              }
              className="hover:text-[#0D0D0D] transition-colors cursor-pointer whitespace-nowrap shrink-0 py-4 border-b-2 border-transparent hover:border-[#88663D]"
            >
              Home
            </button>

            {(['dresses', 'kalamkari'] as const).map((key) => {
              const label = key === 'dresses' ? 'Dresses' : 'Kalamkari';
              const isOpen = activeMega === key;
              return (
                <button
                  key={key}
                  type="button"
                  onMouseEnter={() => setActiveMega(key)}
                  onClick={() => setActiveMega((prev) => (prev === key ? null : key))}
                  aria-expanded={isOpen}
                  className={`inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 py-4 border-b-2 ${
                    isOpen
                      ? 'text-[#0D0D0D] border-[#88663D]'
                      : 'border-transparent hover:text-[#0D0D0D] hover:border-[#88663D]'
                  }`}
                >
                  <span>{label}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              );
            })}

            <button
              type="button"
              onClick={() =>
                handleLinkAction('new-arrivals', {
                  category: 'all',
                  collection: 'new-arrivals',
                  saleOnly: false,
                })
              }
              className="hover:text-[#0D0D0D] transition-colors cursor-pointer whitespace-nowrap shrink-0 py-4 border-b-2 border-transparent hover:border-[#88663D]"
            >
              New Arrivals
            </button>

            <button
              type="button"
              onClick={() =>
                handleLinkAction('collection-explorer', {
                  category: 'all',
                  collection: 'all',
                  saleOnly: true,
                })
              }
              className="text-[#BE2817] hover:text-[#961E10] transition-colors cursor-pointer whitespace-nowrap shrink-0 py-4 border-b-2 border-transparent hover:border-[#BE2817]"
            >
              Sale
            </button>

            <button
              type="button"
              onClick={() => handleLinkAction('our-story')}
              className="hover:text-[#0D0D0D] transition-colors cursor-pointer whitespace-nowrap shrink-0 py-4 border-b-2 border-transparent hover:border-[#88663D]"
            >
              Our Story
            </button>
          </nav>

          {/* Right Utility Actions: Search, Wishlist, Bag + Mobile Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Toggle dress search"
              className="w-9 h-9 flex items-center justify-center text-[#0D0D0D] hover:bg-[#EDE6D6] rounded-sm transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Open wishlist (${wishlistCount} saved)`}
              className="inline-flex items-center gap-1.5 h-9 px-2.5 text-xs font-medium text-[#0D0D0D] hover:bg-[#EDE6D6] rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Heart className={`w-4 h-4 ${wishlistCount > 0 ? 'fill-[#BE2817] text-[#BE2817]' : ''}`} />
              <motion.span
                key={`wl-${wishlistCount}`}
                initial={{ scale: 1.25 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.2 }}
                className="tabular-nums"
              >
                {wishlistCount}
              </motion.span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag (${cartCount} items)`}
              className="inline-flex items-center gap-2 h-9 px-3.5 bg-[#0D0D0D] text-[#F5F2EA] text-xs font-medium rounded-sm hover:bg-[#88663D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bag</span>
              <motion.span
                key={`bag-${cartCount}`}
                initial={{ scale: 1.28 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.22 }}
                className="tabular-nums text-[#CBA361] font-semibold"
              >
                ({cartCount})
              </motion.span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-9 h-9 flex items-center justify-center text-[#0D0D0D] hover:bg-[#EDE6D6] rounded-sm cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Inline Expanding Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="border-t border-[#E2DACA] bg-[#FFFFFF]"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-3"
              >
                <Search className="w-4 h-4 text-[#6B6257] shrink-0" />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search Anarkali dresses, Kalamkari suits, kurta palazzo sets, maxi dresses..."
                  className="flex-1 text-sm text-[#0D0D0D] placeholder:text-[#6B6257] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#0D0D0D] text-[#F5F2EA] text-xs font-medium rounded-sm hover:bg-[#88663D] cursor-pointer whitespace-nowrap"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1.5 text-[#6B6257] hover:text-[#0D0D0D] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop Mega Menu Drawer */}
        <AnimatePresence>
          {activeMega && (
            <motion.div
              key={activeMega}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:block absolute left-0 right-0 top-full bg-[#F5F2EA] border-b border-[#E2DACA] shadow-xl"
            >
            <div className="max-w-7xl mx-auto px-8 py-8 grid grid-cols-12 gap-8 items-start">
              <div className="col-span-3 pr-4 border-r border-[#E2DACA]">
                <h3 className="font-serif-display text-xl text-[#0D0D0D] font-medium">
                  {MEGA_MENUS[activeMega].title}
                </h3>
                <p className="mt-2 text-xs text-[#6B6257] leading-relaxed">
                  {MEGA_MENUS[activeMega].description}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    handleLinkAction('collection-explorer', {
                      category: MEGA_MENUS[activeMega].category,
                      collection: 'all',
                      saleOnly: false,
                    })
                  }
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#88663D] hover:text-[#0D0D0D] cursor-pointer"
                >
                  <span>Explore collection →</span>
                </button>
              </div>

              <div className="col-span-6 grid grid-cols-3 gap-6">
                {MEGA_MENUS[activeMega].columns.map((col) => (
                  <div key={col.heading}>
                    <h4 className="text-xs uppercase tracking-[0.14em] text-[#88663D] font-semibold mb-3">
                      {col.heading}
                    </h4>
                    <ul className="space-y-2 text-xs text-[#0D0D0D]/80">
                      {col.links.map((lnk) => (
                        <li key={lnk.label}>
                          <button
                            type="button"
                            onClick={() =>
                              handleLinkAction('collection-explorer', {
                                category: lnk.category,
                                subCategory: lnk.subCategory,
                                collection: 'all',
                                saleOnly: false,
                              })
                            }
                            className="hover:text-[#88663D] text-left cursor-pointer transition-colors"
                          >
                            {lnk.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="col-span-3">
                <div className="aspect-[4/3] bg-[#EDE6D6] rounded-sm overflow-hidden border border-[#E2DACA]">
                  <img
                    src={MEGA_MENUS[activeMega].image}
                    alt={MEGA_MENUS[activeMega].title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Responsive Menu Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Mobile menu"
              className="lg:hidden border-t border-[#E2DACA] bg-[#F5F2EA] max-h-[75vh] overflow-y-auto px-5 py-4 space-y-2"
            >
            <button
              type="button"
              onClick={() =>
                handleLinkAction('top', { category: 'all', collection: 'all', saleOnly: false })
              }
              className="w-full text-left py-2.5 text-sm font-medium text-[#0D0D0D] border-b border-[#E2DACA]/60 cursor-pointer"
            >
              Home
            </button>

            {(['dresses', 'kalamkari'] as const).map((key) => {
              const title = key === 'dresses' ? 'Dresses' : 'Kalamkari';
              const isExpanded = mobileExpanded === key;
              return (
                <div key={key} className="border-b border-[#E2DACA]/60">
                  <button
                    type="button"
                    onClick={() => setMobileExpanded(isExpanded ? null : key)}
                    className="w-full flex items-center justify-between py-2.5 text-sm font-medium text-[#0D0D0D] cursor-pointer"
                  >
                    <span>{title}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isExpanded && (
                    <div className="pb-3 pl-3 space-y-2">
                      {MEGA_MENUS[key].columns.flatMap((col) =>
                        col.links.map((lnk) => (
                          <button
                            key={lnk.label}
                            type="button"
                            onClick={() =>
                              handleLinkAction('collection-explorer', {
                                category: lnk.category,
                                subCategory: lnk.subCategory,
                                collection: 'all',
                                saleOnly: false,
                              })
                            }
                            className="block w-full text-left py-1 text-xs text-[#6B6257] hover:text-[#0D0D0D] cursor-pointer"
                          >
                            {lnk.label}
                          </button>
                        )),
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={() =>
                handleLinkAction('new-arrivals', {
                  category: 'all',
                  collection: 'new-arrivals',
                  saleOnly: false,
                })
              }
              className="w-full text-left py-2.5 text-sm font-medium text-[#0D0D0D] border-b border-[#E2DACA]/60 cursor-pointer"
            >
              New Arrivals
            </button>

            <button
              type="button"
              onClick={() =>
                handleLinkAction('collection-explorer', {
                  category: 'all',
                  collection: 'all',
                  saleOnly: true,
                })
              }
              className="w-full text-left py-2.5 text-sm font-medium text-[#BE2817] border-b border-[#E2DACA]/60 cursor-pointer"
            >
              Sale
            </button>

            <button
              type="button"
              onClick={() => handleLinkAction('our-story')}
              className="w-full text-left py-2.5 text-sm font-medium text-[#0D0D0D] border-b border-[#E2DACA]/60 cursor-pointer"
            >
              Our Story
            </button>

            <div className="pt-2 flex flex-wrap gap-3 text-xs text-[#88663D] font-medium">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenTracker();
                }}
                className="cursor-pointer"
              >
                Track Order
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenQuote();
                }}
                className="cursor-pointer"
              >
                Bulk Orders
              </button>
            </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
};
