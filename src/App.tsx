import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { CollectionExplorer } from './components/CollectionExplorer';
import { EditorialBands } from './components/EditorialBands';
import { Footer } from './components/Footer';
import { HeroShowcase } from './components/HeroShowcase';
import { Navbar } from './components/Navbar';
import { ProductModal } from './components/ProductModal';
import { QuoteModal } from './components/QuoteModal';
import { ReviewModal } from './components/ReviewModal';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { ToastStack, type ToastNotice } from './components/ToastStack';
import { WishlistDrawer } from './components/WishlistDrawer';
import {
  fetchFirestoreProducts,
  fetchFirestoreReviews,
  seedFirestoreCatalog,
} from './lib/firebase';
import type { CartItem, OccasionTag, PriceBand, Product, ReviewItem } from './types/store';

const CART_STORAGE_KEY = 'mahira_select_bag_v1';
const WISHLIST_STORAGE_KEY = 'mahira_select_wishlist_v1';

export default function App() {
  // Catalog & Reviews State from Node.js Express Backend
  const [products, setProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [averageRating, setAverageRating] = useState<number>(5.0);
  const [totalReviews, setTotalReviews] = useState<number>(248);

  // Active Filters
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeSubCategory, setActiveSubCategory] = useState<string>('');
  const [activeCollection, setActiveCollection] = useState<string>('all');
  const [activeOccasion, setActiveOccasion] = useState<OccasionTag | 'all'>('all');
  const [activePriceBand, setActivePriceBand] = useState<PriceBand>('all');
  const [saleOnly, setSaleOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('featured');

  // Modals, Drawers & Toasts
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartInitialTab, setCartInitialTab] = useState<'bag' | 'track'>('bag');
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const toastTimersRef = useRef<Record<string, number>>({});

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimersRef.current[id];
    if (timer) {
      window.clearTimeout(timer);
      delete toastTimersRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (notice: Omit<ToastNotice, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { ...notice, id }]);
      toastTimersRef.current[id] = window.setTimeout(() => {
        dismissToast(id);
      }, 3500);
    },
    [dismissToast],
  );

  useEffect(() => {
    return () => {
      Object.values(toastTimersRef.current).forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Persisted Bag & Wishlist
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  // Initial load of full catalog & reviews from Express + Firebase Firestore + Auto-seed
  useEffect(() => {
    Promise.all([
      fetch('/api/products').then((res) => (res.ok ? res.json() : { products: [] })),
      fetch('/api/reviews').then((res) => (res.ok ? res.json() : null)),
      fetchFirestoreProducts(),
      fetchFirestoreReviews(),
    ])
      .then(([prodApi, revApi, fsProducts, fsReviews]) => {
        const apiProducts: Product[] = Array.isArray(prodApi?.products) ? prodApi.products : [];
        const apiReviews: ReviewItem[] = Array.isArray(revApi?.reviews) ? revApi.reviews : [];

        if (fsProducts.length > 0) {
          setFirestoreProducts(fsProducts);
        }
        const seenProd = new Set(apiProducts.map((p) => p.id));
        const fsOnlyProd = fsProducts.filter((p) => !seenProd.has(p.id));
        const mergedProducts = [...fsOnlyProd, ...apiProducts];
        setAllProducts(mergedProducts);

        const seenRev = new Set(apiReviews.map((r) => r.id));
        const fsOnlyRev = fsReviews.filter((r) => !seenRev.has(r.id));
        const mergedReviews = [...fsOnlyRev, ...apiReviews];
        setReviews(mergedReviews);

        if (typeof revApi?.averageRating === 'number') setAverageRating(revApi.averageRating);
        if (typeof revApi?.totalReviews === 'number') {
          setTotalReviews(revApi.totalReviews + fsOnlyRev.length);
        }

        // Seed catalog & initial reviews to Firebase Firestore so collections populate immediately
        if (apiProducts.length > 0) {
          seedFirestoreCatalog(apiProducts, apiReviews).catch(() => {
            // Non-blocking
          });
        }
      })
      .catch(() => {
        // handled in main fetch
      });
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    setProductsError(null);
    try {
      const params = new URLSearchParams();
      if (activeCategory !== 'all') params.set('category', activeCategory);
      if (activeSubCategory) params.set('subCategory', activeSubCategory);
      if (activeCollection !== 'all') params.set('collection', activeCollection);
      if (activeOccasion !== 'all') params.set('occasion', activeOccasion);
      if (activePriceBand !== 'all') params.set('priceBand', activePriceBand);
      if (saleOnly) params.set('sale', 'true');
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (sortBy !== 'featured') params.set('sort', sortBy);

      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) throw new Error('Unable to load Mahira Select catalog.');
      const data = await res.json();
      setProducts(data.products || []);
      setCounts(data.counts || {});
    } catch (err) {
      setProductsError(err instanceof Error ? err.message : 'Failed to load catalog.');
    } finally {
      setLoadingProducts(false);
    }
  }, [
    activeCategory,
    activeSubCategory,
    activeCollection,
    activeOccasion,
    activePriceBand,
    saleOnly,
    searchQuery,
    sortBy,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchProducts();
    }, 100);
    return () => window.clearTimeout(timer);
  }, [fetchProducts]);

  const handleNavigate = (
    sectionId: string,
    opts?: { category?: string; subCategory?: string; collection?: string; saleOnly?: boolean },
  ) => {
    if (opts) {
      if (typeof opts.category === 'string') setActiveCategory(opts.category);
      setActiveSubCategory(opts.subCategory ?? '');
      if (typeof opts.collection === 'string') setActiveCollection(opts.collection);
      if (typeof opts.saleOnly === 'boolean') setSaleOnly(opts.saleOnly);
    }

    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const handleAddToCart = (product: Product, size?: string, quantity = 1) => {
    const chosenSize = size || product.sizes[0] || 'Free Size';
    setCartItems((prev) => {
      const existing = prev.find(
        (item) => item.productId === product.id && item.size === chosenSize,
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id && item.size === chosenSize
            ? { ...item, quantity: Math.min(20, item.quantity + quantity) }
            : item,
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          categoryLabel: product.categoryLabel,
          price: product.price,
          image: product.image,
          size: chosenSize,
          quantity,
        },
      ];
    });
    pushToast({
      kind: 'bag',
      title: 'Added to Bag',
      subtitle: `${product.name} · ${chosenSize}`,
      actionLabel: 'View Bag',
      onAction: () => {
        setCartInitialTab('bag');
        setCartOpen(true);
      },
    });
  };

  const handleUpdateCartQty = (productId: string, size: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveCartItem = (productId: string, size: string) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size)),
    );
  };

  const handleToggleWishlist = (productId: string) => {
    const wasSaved = wishlistIds.includes(productId);
    const targetProduct =
      allProducts.find((p) => p.id === productId) || products.find((p) => p.id === productId);
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
    pushToast(
      wasSaved
        ? {
            kind: 'wishlist',
            title: 'Removed from Wishlist',
            subtitle: targetProduct?.name,
          }
        : {
            kind: 'wishlist',
            title: 'Added to Wishlist',
            subtitle: targetProduct?.name,
            actionLabel: 'View Wishlist',
            onAction: () => setWishlistOpen(true),
          },
    );
  };

  const handleResetFilters = () => {
    setActiveCategory('all');
    setActiveSubCategory('');
    setActiveCollection('all');
    setActiveOccasion('all');
    setActivePriceBand('all');
    setSaleOnly(false);
    setSearchQuery('');
    setSortBy('featured');
  };

  const displayedProducts = useMemo(() => {
    if (firestoreProducts.length === 0) return products;
    const seen = new Set(products.map((p) => p.id));
    const q = searchQuery.trim().toLowerCase();
    const sub = activeSubCategory.trim().toLowerCase();
    const extra = firestoreProducts.filter((p) => {
      if (seen.has(p.id)) return false;
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (
        sub &&
        !`${p.subCategory} ${p.name} ${p.categoryLabel}`.toLowerCase().includes(sub)
      ) {
        return false;
      }
      if (
        activeCollection !== 'all' &&
        !p.collections.includes(activeCollection as 'new-arrivals' | 'best-sellers' | 'trending')
      ) {
        return false;
      }
      if (activeOccasion !== 'all' && !p.occasions.includes(activeOccasion)) return false;
      if (saleOnly && !(p.compareAtPrice && p.compareAtPrice > p.price)) return false;
      if (activePriceBand === 'under-499' && p.price >= 500) return false;
      if (activePriceBand === 'under-999' && p.price >= 1000) return false;
      if (activePriceBand === 'under-1999' && p.price >= 2000) return false;
      if (activePriceBand === '2000-plus' && p.price < 2000) return false;
      if (
        q &&
        !`${p.name} ${p.categoryLabel} ${p.fabric} ${p.description}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    const combined = [...extra, ...products];
    if (sortBy === 'price-asc') return [...combined].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...combined].sort((a, b) => b.price - a.price);
    return combined;
  }, [
    firestoreProducts,
    products,
    activeCategory,
    activeSubCategory,
    activeCollection,
    activeOccasion,
    activePriceBand,
    saleOnly,
    searchQuery,
    sortBy,
  ]);

  const totalBagCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistProducts = allProducts.filter((p) => wishlistIds.includes(p.id));
  const bestSellers = allProducts.filter((p) => p.collections.includes('best-sellers'));

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F5F2EA] text-[#0D0D0D]">
      <ScrollProgressBar />
      {/* Exact Mahira Select App Bar at Top of Screen */}
      <Navbar
        cartCount={totalBagCount}
        wishlistCount={wishlistProducts.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => {
          setCartInitialTab('bag');
          setCartOpen(true);
        }}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenTracker={() => {
          setCartInitialTab('track');
          setCartOpen(true);
        }}
        onOpenQuote={() => setQuoteOpen(true)}
        onNavigate={handleNavigate}
      />

      {/* HD 3-Slide Campaign Hero + Crimson Curtain Reveal */}
      <HeroShowcase onNavigate={handleNavigate} />

      {/* Main Home Page Sections */}
      <main className="flex-1">
        <CollectionExplorer
          products={displayedProducts}
          allProducts={allProducts}
          loading={loadingProducts}
          error={productsError}
          activeCategory={activeCategory}
          activeSubCategory={activeSubCategory}
          activeCollection={activeCollection}
          activeOccasion={activeOccasion}
          activePriceBand={activePriceBand}
          saleOnly={saleOnly}
          searchQuery={searchQuery}
          sortBy={sortBy}
          counts={counts}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onChangeCategory={(cat) => {
            setActiveCategory(cat);
            setActiveSubCategory('');
            setSaleOnly(false);
          }}
          onChangeCollection={setActiveCollection}
          onChangeOccasion={setActiveOccasion}
          onChangePriceBand={setActivePriceBand}
          onToggleSaleOnly={() => setSaleOnly((prev) => !prev)}
          onChangeSearch={setSearchQuery}
          onChangeSort={setSortBy}
          onResetFilters={handleResetFilters}
          onRetry={fetchProducts}
          onSelectProduct={setSelectedProduct}
          onAddToCart={handleAddToCart}
        />

        <EditorialBands
          bestSellers={bestSellers}
          reviews={reviews}
          averageRating={averageRating}
          totalReviews={totalReviews}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onSelectProduct={setSelectedProduct}
          onAddToCart={handleAddToCart}
          onFilterCategory={(cat, sub) =>
            handleNavigate('collection-explorer', {
              category: cat,
              subCategory: sub || '',
              collection: 'all',
              saleOnly: false,
            })
          }
          onFilterOccasion={(occ) => {
            setActiveOccasion(occ);
            setActiveCategory('all');
            setActiveSubCategory('');
            setSaleOnly(false);
            document.getElementById('collection-explorer')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onOpenQuote={() => setQuoteOpen(true)}
          onOpenReviewModal={() => setReviewModalOpen(true)}
        />
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenOrderTracker={() => {
          setCartInitialTab('track');
          setCartOpen(true);
        }}
        onOpenQuote={() => setQuoteOpen(true)}
      />

      {/* Product Detail Modal */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(product, size, quantity) => handleAddToCart(product, size, quantity)}
      />

      {/* Wishlist Drawer */}
      <WishlistDrawer
        isOpen={wishlistOpen}
        items={wishlistProducts}
        onClose={() => setWishlistOpen(false)}
        onRemove={handleToggleWishlist}
        onSelectProduct={setSelectedProduct}
        onMoveToBag={(product) => {
          handleAddToCart(product, product.sizes[0], 1);
          setWishlistOpen(false);
          setCartInitialTab('bag');
          setCartOpen(true);
        }}
      />

      {/* Shopping Bag, Checkout & Order Tracking Drawer */}
      <CartCheckoutDrawer
        isOpen={cartOpen}
        items={cartItems}
        initialTab={cartInitialTab}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
      />

      {/* Bulk / Boutique Quote Modal */}
      <QuoteModal isOpen={quoteOpen} onClose={() => setQuoteOpen(false)} />

      {/* Customer Review Modal */}
      <ReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        onSubmitted={(newRev) => {
          setReviews((prev) => [newRev, ...prev]);
          setTotalReviews((prev) => prev + 1);
          pushToast({
            kind: 'info',
            title: 'Review Published',
            subtitle: 'Thank you for sharing your Mahira Select experience.',
          });
        }}
      />

      {/* Bag & Wishlist Toast Notifications */}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  );
}
