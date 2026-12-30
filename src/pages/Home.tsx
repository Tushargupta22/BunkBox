import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { useAdminKitchen } from '../context/AdminKitchenContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { dealsApi, Deal } from '../services/api';
import { MenuItem } from '../data/mockData';
import { HeroCarousel, HeroSlide } from '../components/bunkbox/HeroCarousel';
import { MealPassCard } from '../components/bunkbox/MealPassCard';
import { CategoryGrid } from '../components/bunkbox/CategoryGrid';

// Canonical Stitch BUNKBOX (5408541493945722687) Hero Slides
const STITCH_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'deal-hero',
    title: 'Up to 40% OFF Pizza & Brews',
    subtitle: 'Delivered between lectures to your hostel or block in 10 mins',
    badge: 'BUNK BREAK SALE',
    scheduleLabel: '02:14:09',
    price: 179,
    originalPrice: 299,
    ctaText: 'Order Now',
    ctaTo: '/menu',
    image: '/assets/stitch/pizza-coffee-combo.jpg',
  },
  {
    id: 'deal-1',
    title: 'Campus Exclusive – Burger Combo',
    subtitle: 'Smash Burger + Crispy Fries + Cold Brew · 10 min hostel delivery',
    badge: '30% OFF',
    scheduleLabel: 'Daily',
    price: 139,
    originalPrice: 199,
    ctaText: 'Shop Now',
    ctaTo: '/menu',
    image: '/assets/stitch/smash-burger.jpg',
  },
  {
    id: 'deal-3',
    title: 'Student Special – Food Combos',
    subtitle: 'Paneer & Dal Deluxe Thali + Sweet Lassi · Freshly packed',
    badge: 'STUDENT PICK',
    scheduleLabel: 'Daily',
    price: 119,
    originalPrice: 169,
    ctaText: 'Grab Now',
    ctaTo: '/menu',
    image: '/assets/stitch/special-campus-thali.jpg',
  },
  {
    id: 'deal-4',
    title: 'Bunk Break – Coffee Deals',
    subtitle: 'Peri-Peri Fries + Chilled Caramel Cold Coffee between lectures',
    badge: '38% OFF',
    scheduleLabel: 'Time-Limited',
    price: 99,
    originalPrice: 159,
    ctaText: 'Shop Now',
    ctaTo: '/menu',
    image: '/assets/stitch/iced-caramel-cold-coffee.jpg',
  },
  {
    id: 'deal-5',
    title: 'Exam-Time All-Nighter Kit',
    subtitle: 'Cold Brew + Highlighters + Sticky Notes · Open till 2 AM',
    badge: 'EXAM OFFER',
    scheduleLabel: 'Exam-Time',
    price: 149,
    originalPrice: 199,
    ctaText: 'Shop Kit',
    ctaTo: '/menu',
    image: '/assets/stitch/exam-survival-kit.jpg',
  },
];

// Canonical Stitch Hot Deals (3 cards)
const STITCH_HOT_DEALS = [
  {
    id: 'stitch-fries',
    badge: '40% OFF',
    tag: 'Limited Time',
    name: 'Peri-Peri Fries',
    mobileName: 'Peri-Peri Fries',
    subtitle: '180g · Delivered in 8 min',
    mobileSubtitle: '180g · 8 min',
    price: 59,
    originalPrice: 99,
    image: '/assets/stitch/peri-peri-fries.jpg',
    matchKeyword: 'fries',
  },
  {
    id: 'stitch-coffee',
    badge: '35% OFF',
    tag: 'Bestseller',
    name: 'Caramel Cold Coffee',
    mobileName: 'Cold Coffee',
    subtitle: '350ml · Chilled brew',
    mobileSubtitle: '350ml · Chilled',
    price: 65,
    originalPrice: 100,
    image: '/assets/stitch/iced-caramel-cold-coffee.jpg',
    matchKeyword: 'coffee',
  },
  {
    id: 'stitch-burger',
    badge: '30% OFF',
    tag: 'Hot & Fresh',
    name: 'Crispy Smash Burger',
    mobileName: 'Smash Burger',
    subtitle: 'With melted cheddar',
    mobileSubtitle: 'Melted cheddar',
    price: 84,
    originalPrice: 120,
    image: '/assets/stitch/smash-burger.jpg',
    matchKeyword: 'burger',
  },
];

// Canonical Stitch Trending on Campus (4 horizontal cards)
const STITCH_TRENDING = [
  {
    id: 'tr-1',
    name: 'All-Nighter Study Kit',
    category: 'Stationery',
    badge: 'EXAM KIT',
    badgeClass: 'bg-apple-blue-brand text-apple-blue-on-brand',
    description: 'Spiral notebook + 4 pastel highlighters + gel pens',
    delivery: '10 min',
    price: 149,
    originalPrice: 189,
    image: '/assets/stitch/all-nighter-study-kit.jpg',
    ctaType: 'add' as const,
    matchKeyword: 'study',
  },
  {
    id: 'tr-2',
    name: 'Choco Waffle Sundae',
    category: 'Ice Cream',
    badge: '25% OFF',
    badgeClass: 'bg-mint-soft text-mint-on-soft',
    description: 'Double Belgian chocolate scoop with crispy waffle bowl',
    delivery: '10 min',
    price: 75,
    originalPrice: 100,
    image: '/assets/stitch/choco-waffle-sundae.jpg',
    ctaType: 'add' as const,
    matchKeyword: 'ice cream',
  },
  {
    id: 'tr-3',
    name: 'Iced Caramel Cold Coffee',
    category: 'Beverage',
    badge: 'BESTSELLER',
    badgeClass: 'bg-berry-brand text-berry-on-brand',
    description: '350ml chilled espresso brew topped with caramel drizzle',
    delivery: '8 min',
    price: 65,
    originalPrice: 100,
    image: '/assets/stitch/iced-caramel-cold-coffee.jpg',
    ctaType: 'add' as const,
    matchKeyword: 'coffee',
  },
  {
    id: 'tr-4',
    name: 'Crispy Smash Burger Combo',
    category: 'Combo',
    badge: '30% OFF',
    badgeClass: 'bg-mint-soft text-mint-on-soft',
    description: 'Double cheese smash burger + salted fries',
    delivery: '10 min',
    price: 119,
    originalPrice: 170,
    image: '/assets/stitch/smash-burger.jpg',
    ctaType: 'shop' as const,
    matchKeyword: 'burger',
  },
];

export const Home: React.FC = () => {
  const { student, user } = useStudent();
  const { menuItems } = useAdminKitchen();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [ownerDeals, setOwnerDeals] = useState<Deal[]>([]);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      dealsApi.getTodaysHighlights().catch(() => null),
      dealsApi.getActiveDeals().catch(() => null),
    ]).then(([hlRes, activeRes]) => {
      if (!mounted) return;
      const mergedMap = new Map<string, Deal>();
      for (const d of hlRes?.deals || []) mergedMap.set(d._id, d);
      for (const d of activeRes?.deals || []) mergedMap.set(d._id, d);
      setOwnerDeals([...mergedMap.values()].filter((d) => d.isActive !== false));
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Use owner CMS deals when published; otherwise preserve exact Stitch 5-slide Hero Carousel
  const heroSlides: HeroSlide[] = useMemo(() => {
    const eligible = ownerDeals.filter((d) => (d.availableFor === 'subscriber' ? student.isPlusMember : true));
    if (eligible.length > 0) {
      return eligible.map((d) => ({
        id: d._id,
        title: d.title,
        subtitle: d.description || 'Delivered between lectures to your hostel or block in 10 mins',
        badge: d.discountPercentage ? `${d.discountPercentage}% OFF` : 'FEATURED DEAL',
        scheduleLabel: 'Daily',
        price: d.discountedPrice > 0 ? d.discountedPrice : undefined,
        originalPrice: d.originalPrice > 0 ? d.originalPrice : undefined,
        ctaText: 'Order Now',
        ctaTo: '/menu',
        image: d.image || '/assets/stitch/pizza-coffee-combo.jpg',
      }));
    }
    return STITCH_HERO_SLIDES;
  }, [ownerDeals, student.isPlusMember]);

  // Connect Stitch card Add buttons to matching real MongoDB menu items when available
  const addStitchItem = (payload: {
    id: string;
    name: string;
    price: number;
    originalPrice?: number;
    image: string;
    category: string;
    matchKeyword: string;
  }) => {
    const liveMatch = menuItems.find(
      (m) => m.inStock && m.price > 0 && m.name.toLowerCase().includes(payload.matchKeyword.toLowerCase())
    );
    if (liveMatch) {
      addToCart(liveMatch, 1);
      showToast(`${liveMatch.name} (₹${liveMatch.price}) added to box`);
      return;
    }
    const cartItem: MenuItem = {
      id: payload.id,
      name: payload.name,
      category: payload.category,
      station: 'BunkBox Hub',
      description: payload.name,
      price: payload.price,
      originalPrice: payload.originalPrice,
      rating: 4.8,
      reviewsCount: 120,
      prepTime: '10 min',
      isVeg: true,
      points: Math.floor(payload.price / 10),
      image: payload.image,
      inStock: true,
      stockCount: 25,
    };
    addToCart(cartItem, 1);
    showToast(`${payload.name} (₹${payload.price}) added to box`);
  };

  // Real Meal Pass data when authenticated & subscribed; exact Stitch card when browsing
  const activeSub = user?.subscription;
  const hasActivePass = Boolean(
    student.isPlusMember && activeSub?.isActive && activeSub.endDate && new Date(activeSub.endDate) > new Date()
  );

  const passLimit = useMemo(() => {
    if (!activeSub) return 15;
    const planType = (activeSub.planType || '').toLowerCase();
    const planName = (activeSub.plan || '').toLowerCase();
    if (planType === 'weekly' || planName.includes('weekly') || planName.includes('snack')) return 7;
    if (planType === '3-month' || planType === 'semester' || planName.includes('3-month') || planName.includes('semester')) return 20;
    return 8;
  }, [activeSub]);

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-xl py-gutter-lg sm:py-gutter-xl flex flex-col gap-gutter-xl sm:gap-section">
      {/* 1. Unified Full-Width Promotional Hero Carousel */}
      <section id="unified-hero-section" aria-label="Featured campus promotions">
        <HeroCarousel slides={heroSlides} />
      </section>

      {/* 2. Meal Pass Banner (Exact Stitch position & styling) */}
      <section id="meal-pass-section" aria-label="Active Meal Pass status">
        {hasActivePass && activeSub ? (
          <MealPassCard
            planName={activeSub.plan || '15-Day Lunch Pass'}
            validTill={student.plusExpiry}
            usedCount={activeSub.subscriptionUsageCount || 0}
            totalLimit={passLimit}
            savingsLabel={passLimit === 7 ? 'Save ₹10/order' : 'Save ₹450/mo'}
            primaryActionLabel="Redeem Meal"
            variant="banner"
          />
        ) : (
          <MealPassCard
            planName="15-Day Lunch Pass"
            price={999}
            validTill="31 Dec 2026"
            usedCount={6}
            totalLimit={15}
            savingsLabel="Save ₹450/mo"
            primaryActionLabel="Redeem Meal"
            variant="banner"
          />
        )}
      </section>

      {/* 3. Quick Categories (3x3 Mobile / 9-col Desktop Strip) */}
      <section id="categories" aria-labelledby="categories-heading" className="flex flex-col gap-gutter-sm sm:gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 id="categories-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
            Quick Categories
          </h2>
          <Link to="/menu" className="font-label text-label-sm text-apple-blue-brand dark:text-apple-blue-bright">
            <span className="sm:hidden">All 9</span>
            <span className="hidden sm:inline">All 9 Categories</span>
          </Link>
        </div>
        <CategoryGrid />
      </section>

      {/* 4. Today's Hot Deals + Exam Survival Spotlight (2x2 Mobile / 9+3 Desktop) */}
      <section id="deals" aria-labelledby="hot-deals-heading" className="flex flex-col gap-gutter-sm sm:gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-xs sm:gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm">
            <h2 id="hot-deals-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
              <span className="sm:hidden">Hot Deals</span>
              <span className="hidden sm:inline">Today&apos;s Hot Deals</span>
            </h2>
            <span className="inline-flex items-center gap-1 sm:gap-gutter-xs px-gutter-xs sm:px-gutter-sm py-0.5 rounded-full bg-berry-soft text-berry-on-soft font-mono text-mono-sm tabular-nums">
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">timer</span>
              <span>01:48:22</span>
            </span>
          </div>
          <Link to="/menu" className="font-label text-label-sm text-indigo-brand dark:text-indigo-bright">
            <span className="sm:hidden">See all</span>
            <span className="hidden sm:inline">See all deals</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-sm lg:gap-gutter-lg items-stretch">
          {/* 3 Deal Cards + Mobile 4th Exam Kit Card */}
          <div className="lg:col-span-9 grid grid-cols-2 md:grid-cols-3 gap-gutter-sm md:gap-gutter-md items-stretch">
            {STITCH_HOT_DEALS.map((deal) => (
              <article
                key={deal.id}
                className="h-full p-gutter-sm md:p-gutter-md rounded-xl bg-redesign-light-surface dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col justify-between gap-gutter-xs md:gap-gutter-sm transition-colors duration-200"
              >
                <div className="relative rounded-lg overflow-hidden bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high">
                  <img
                    src={deal.image}
                    alt={deal.name}
                    className="w-full h-28 md:h-44 object-cover"
                  />
                  <span className="absolute top-1.5 left-1.5 md:top-2 md:left-2 px-gutter-xs md:px-gutter-sm py-0.5 rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm tabular-nums">
                    {deal.badge}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 md:gap-gutter-xs">
                  <span className="text-label-sm text-berry-brand dark:text-berry-soft">{deal.tag}</span>
                  <h3 className="font-title text-title-sm md:text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                    <span className="md:hidden">{deal.mobileName}</span>
                    <span className="hidden md:inline">{deal.name}</span>
                  </h3>
                  <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                    <span className="md:hidden">{deal.mobileSubtitle}</span>
                    <span className="hidden md:inline">{deal.subtitle}</span>
                  </p>
                </div>
                <footer className="flex items-center justify-between pt-gutter-xs">
                  <div className="flex items-baseline gap-1 md:gap-gutter-xs">
                    <span className="font-title text-title-sm md:text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface tabular-nums">
                      ₹{deal.price}
                    </span>
                    <span className="text-body-sm line-through text-redesign-light-on-variant dark:text-redesign-dark-on-variant tabular-nums">
                      ₹{deal.originalPrice}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      addStitchItem({
                        id: deal.id,
                        name: deal.name,
                        price: deal.price,
                        originalPrice: deal.originalPrice,
                        image: deal.image,
                        category: deal.tag,
                        matchKeyword: deal.matchKeyword,
                      })
                    }
                    className="inline-flex items-center gap-0.5 md:gap-gutter-xs px-gutter-sm md:px-gutter-md py-1 md:py-gutter-xs rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright font-label text-label-sm transition-transform duration-tap-feedback ease-tap-feedback active:scale-95"
                  >
                    <span className="material-symbols-outlined text-body-sm md:text-body-md" aria-hidden="true">add</span>
                    <span>Add</span>
                  </button>
                </footer>
              </article>
            ))}

            {/* Mobile 4th Card Slot: Exam Survival Spotlight */}
            <article className="md:hidden h-full p-gutter-sm rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col justify-between gap-gutter-xs transition-colors duration-200">
              <div className="relative rounded-lg overflow-hidden bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high">
                <img
                  src="/assets/stitch/exam-survival-kit.jpg"
                  alt="Exam survival kit with cold coffee, snacks, and stationery"
                  className="w-full h-28 object-cover"
                />
                <span className="absolute top-1.5 left-1.5 px-gutter-xs py-0.5 rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm">
                  EXAM KIT
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-label-sm text-indigo-brand dark:text-indigo-bright">Late Night</span>
                <h3 className="font-title text-title-sm text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                  All-Nighter Fuel
                </h3>
                <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                  Open till 2 AM
                </p>
              </div>
              <footer className="pt-gutter-xs">
                <button
                  type="button"
                  onClick={() =>
                    addStitchItem({
                      id: 'all-nighter-kit',
                      name: 'All-Nighter Fuel Kit',
                      price: 149,
                      originalPrice: 189,
                      image: '/assets/stitch/exam-survival-kit.jpg',
                      category: 'Exam Kit',
                      matchKeyword: 'coffee',
                    })
                  }
                  className="w-full inline-flex items-center justify-center px-gutter-sm py-1 rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm transition-transform duration-tap-feedback ease-tap-feedback active:scale-95"
                >
                  Shop Kits
                </button>
              </footer>
            </article>
          </div>

          {/* Desktop Exam Survival Spotlight (3 cols) */}
          <article className="hidden md:flex lg:col-span-3 h-full p-gutter-md rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex-col justify-between gap-gutter-sm transition-colors duration-200">
            <div className="relative rounded-lg overflow-hidden bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high">
              <img
                src="/assets/stitch/exam-survival-kit.jpg"
                alt="Exam survival kit with cold coffee, snacks, and stationery"
                className="w-full h-44 object-cover"
              />
              <span className="absolute top-2 left-2 px-gutter-sm py-0.5 rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm">
                EXAM KIT
              </span>
              <span className="absolute top-2 right-2 px-gutter-sm py-0.5 rounded-full bg-redesign-dark-surface/90 font-mono text-mono-sm text-indigo-bright">
                NIGHT25
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="text-label-sm text-indigo-brand dark:text-indigo-bright">Late Night</span>
              <h3 className="font-title text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                All-Nighter Fuel
              </h3>
              <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                Cold brew, pens &amp; prints till 2 AM
              </p>
            </div>
            <footer className="pt-gutter-xs">
              <button
                type="button"
                onClick={() =>
                  addStitchItem({
                    id: 'all-nighter-kit',
                    name: 'All-Nighter Fuel Kit',
                    price: 149,
                    originalPrice: 189,
                    image: '/assets/stitch/exam-survival-kit.jpg',
                    category: 'Exam Kit',
                    matchKeyword: 'coffee',
                  })
                }
                className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-xs rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm transition-transform duration-tap-feedback ease-tap-feedback active:scale-95"
              >
                Shop Kits
              </button>
            </footer>
          </article>
        </div>
      </section>

      {/* 5. Today's Special Thali */}
      <section aria-label="Today's Special Thali">
        <article className="p-gutter-md sm:p-gutter-lg rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm sm:gap-gutter-lg transition-colors duration-200">
          <div className="flex items-center gap-gutter-md sm:gap-gutter-lg min-w-0">
            <img
              src="/assets/stitch/special-campus-thali.jpg"
              alt="Today's Special Campus Thali"
              className="w-20 h-20 sm:w-32 sm:h-32 rounded-lg object-cover shrink-0"
            />
            <div className="flex-1 min-w-0 flex flex-col gap-1 sm:gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-xs">
                <span className="px-gutter-xs sm:px-gutter-sm py-0.5 rounded-full bg-indigo-soft text-indigo-on-soft font-label text-label-sm">
                  SPECIAL THALI
                </span>
                <span className="px-gutter-xs sm:px-gutter-sm py-0.5 rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm tabular-nums">
                  32% OFF
                </span>
              </div>
              <h2 className="font-headline text-title-md sm:text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                Paneer &amp; Dal Deluxe
              </h2>
              <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                <span className="sm:hidden">2 Butter Naan, Jeera Rice, Dal Tadka &amp; Gulab Jamun</span>
                <span className="hidden sm:inline">2 Butter Naan, Jeera Rice, Dal Tadka &amp; Gulab Jamun · Freshly packed in 10 min</span>
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-gutter-lg w-full sm:w-auto pt-gutter-xs sm:pt-0 border-t sm:border-t-0 border-redesign-light-border dark:border-redesign-dark-border shrink-0">
            <div className="flex items-baseline gap-gutter-xs">
              <span className="font-headline text-headline-md sm:text-headline-lg text-redesign-light-on-surface dark:text-redesign-dark-on-surface tabular-nums">
                ₹89
              </span>
              <span className="text-body-sm line-through text-redesign-light-on-variant dark:text-redesign-dark-on-variant tabular-nums">
                ₹130
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                addStitchItem({
                  id: 'special-deluxe-thali',
                  name: 'Special Deluxe Thali',
                  price: 89,
                  originalPrice: 130,
                  image: '/assets/stitch/special-campus-thali.jpg',
                  category: 'Meals & Thalis',
                  matchKeyword: 'thali',
                })
              }
              className="inline-flex items-center gap-gutter-xs px-gutter-lg sm:px-gutter-xl py-1.5 sm:py-gutter-sm rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright font-label text-label-sm sm:text-label-lg transition-transform duration-tap-feedback ease-tap-feedback active:scale-95"
            >
              <span className="material-symbols-outlined text-body-md sm:text-title-md" aria-hidden="true">add</span>
              <span>Add</span>
            </button>
          </div>
        </article>
      </section>

      {/* 6. Trending on Campus (Exact Stitch 4 cards) */}
      <section id="trending-section" aria-labelledby="trending-heading" className="flex flex-col gap-gutter-sm sm:gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-xs sm:gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm">
            <h2 id="trending-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
              <span className="sm:hidden">Trending</span>
              <span className="hidden sm:inline">Trending on Campus</span>
            </h2>
            <span className="px-gutter-xs sm:px-gutter-sm py-0.5 rounded-full bg-indigo-soft text-indigo-on-soft font-label text-label-sm">
              Owner Pick
            </span>
          </div>
          <Link to="/menu" className="font-label text-label-sm text-apple-blue-brand dark:text-apple-blue-bright">
            View All
          </Link>
        </div>

        <div id="trending-grid" className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm md:gap-gutter-lg items-stretch">
          {STITCH_TRENDING.map((item) => (
            <article
              key={item.id}
              className="h-full p-gutter-md rounded-xl bg-redesign-light-surface dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex items-center gap-gutter-md transition-colors duration-200"
            >
              <div className="relative rounded-lg overflow-hidden bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high shrink-0">
                <img src={item.image} alt={item.name} className="w-28 h-28 object-cover" />
                <span className={`absolute top-1.5 left-1.5 px-gutter-xs py-0.5 rounded-full ${item.badgeClass} font-label text-label-sm`}>
                  {item.badge}
                </span>
              </div>
              <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className="font-label text-label-sm text-indigo-brand dark:text-indigo-bright">{item.category}</span>
                  <span className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">{item.delivery}</span>
                </div>
                <h3 className="font-title text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                  {item.name}
                </h3>
                <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                  {item.description}
                </p>
                <div className="flex items-center justify-between pt-gutter-xs">
                  <div className="flex items-baseline gap-gutter-xs">
                    <span className="font-title text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface tabular-nums">
                      ₹{item.price}
                    </span>
                    <span className="text-body-sm line-through text-redesign-light-on-variant dark:text-redesign-dark-on-variant tabular-nums">
                      ₹{item.originalPrice}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      addStitchItem({
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        originalPrice: item.originalPrice,
                        image: item.image,
                        category: item.category,
                        matchKeyword: item.matchKeyword,
                      })
                    }
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright font-label text-label-sm transition-transform duration-tap-feedback ease-tap-feedback active:scale-95"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      {item.ctaType === 'shop' ? 'arrow_forward' : 'add'}
                    </span>
                    <span>{item.ctaType === 'shop' ? 'Shop Now' : 'Add'}</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
