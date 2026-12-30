import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { useAdminKitchen } from '../context/AdminKitchenContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { dealsApi, Deal, HighlightSettings } from '../services/api';
import { HeroCarousel, HeroSlide } from '../components/bunkbox/HeroCarousel';
import { MealPassCard } from '../components/bunkbox/MealPassCard';
import { CategoryGrid } from '../components/bunkbox/CategoryGrid';
import { BunkProductCard } from '../components/bunkbox/BunkProductCard';

const useMidnightCountdown = () => {
  const [text, setText] = useState('00:00:00');
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const istOffset = 5.5 * 60 * 60 * 1000;
      const istNow = new Date(now.getTime() + istOffset);
      const secondsLeft =
        (23 - istNow.getUTCHours()) * 3600 +
        (59 - istNow.getUTCMinutes()) * 60 +
        (59 - istNow.getUTCSeconds());
      const hh = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
      const mm = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
      const ss = String(secondsLeft % 60).padStart(2, '0');
      setText(`${hh}:${mm}:${ss}`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return text;
};

export const Home: React.FC = () => {
  const { student, user } = useStudent();
  const { menuItems, isLoadingMenu } = useAdminKitchen();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const countdown = useMidnightCountdown();

  const [ownerDeals, setOwnerDeals] = useState<Deal[]>([]);
  const [highlightSettings, setHighlightSettings] = useState<HighlightSettings | null>(null);
  const [loadingDeals, setLoadingDeals] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      dealsApi.getTodaysHighlights().catch(() => null),
      dealsApi.getActiveDeals().catch(() => null),
    ])
      .then(([hlRes, activeRes]) => {
        if (!mounted) return;
        if (hlRes?.settings) setHighlightSettings(hlRes.settings);
        const mergedMap = new Map<string, Deal>();
        for (const d of hlRes?.deals || []) mergedMap.set(d._id, d);
        for (const d of activeRes?.deals || []) mergedMap.set(d._id, d);
        setOwnerDeals([...mergedMap.values()].filter((d) => d.isActive !== false));
      })
      .finally(() => {
        if (mounted) setLoadingDeals(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Build Hero Carousel slides from real owner CMS deals/highlights; fallback ONLY to Stitch brand visual when 0 owner promos exist
  const heroSlides: HeroSlide[] = useMemo(() => {
    const eligible = ownerDeals.filter((d) => {
      if (d.availableFor === 'subscriber') return student.isPlusMember;
      return true;
    });

    if (eligible.length > 0) {
      return eligible.map((d) => ({
        id: d._id,
        title: d.title,
        subtitle: d.description || 'Limited campus drop — order fresh from BUNKBOX.',
        badge: d.discountPercentage ? `${d.discountPercentage}% OFF` : d.showInHighlights ? 'HIGHLIGHT' : 'FEATURED DEAL',
        scheduleLabel: countdown,
        price: d.discountedPrice > 0 ? d.discountedPrice : undefined,
        originalPrice: d.originalPrice > 0 ? d.originalPrice : undefined,
        ctaText: 'Order Now',
        ctaTo: '/menu',
        image: d.image || highlightSettings?.backgroundImage || '/assets/stitch/pizza-coffee-combo.jpg',
      }));
    }

    if (highlightSettings && highlightSettings.isActive !== false && highlightSettings.heading) {
      return [
        {
          id: highlightSettings._id || 'owner-highlight',
          title: highlightSettings.heading || highlightSettings.title || 'BUNKBOX Campus Specials',
          subtitle: highlightSettings.subtitle || highlightSettings.description || 'Fresh meals & brews delivered between lectures.',
          badge: highlightSettings.badgeText || highlightSettings.badge || 'CAMPUS PICK',
          scheduleLabel: countdown,
          price: highlightSettings.price > 0 ? highlightSettings.price : undefined,
          originalPrice: highlightSettings.originalPrice || undefined,
          ctaText: highlightSettings.ctaText || 'Explore Menu',
          ctaTo: '/menu',
          image: highlightSettings.backgroundImage || highlightSettings.image || '/assets/stitch/pizza-coffee-combo.jpg',
        },
      ];
    }

    // Approved Stitch fallback brand visual when 0 active owner promotions exist
    return [
      {
        id: 'stitch-fallback-hero',
        title: 'Your Campus. Your Essentials. One Box.',
        subtitle: 'Fresh campus meals, snacks, and cold coffee ready fast between lectures.',
        badge: 'BUNKBOX CAMPUS',
        scheduleLabel: countdown,
        ctaText: 'Browse Menu',
        ctaTo: '/menu',
        image: '/assets/stitch/pizza-coffee-combo.jpg',
      },
    ];
  }, [ownerDeals, highlightSettings, student.isPlusMember, countdown]);

  // Filter out legacy test-token records from visual storefront while keeping DB untouched
  const liveFoods = useMemo(
    () =>
      menuItems.filter(
        (item) => item.inStock && item.price > 0 && !/test token/i.test(item.name)
      ),
    [menuItems]
  );

  // Hot Deals: prioritized by discounted items (originalPrice > price), then popular items
  const hotDeals = useMemo(() => {
    const discounted = liveFoods.filter((f) => f.originalPrice && f.originalPrice > f.price);
    const popular = liveFoods.filter((f) => f.isPopular && !discounted.some((d) => d.id === f.id));
    const rest = liveFoods.filter(
      (f) => !discounted.some((d) => d.id === f.id) && !popular.some((p) => p.id === f.id)
    );
    return [...discounted, ...popular, ...rest].slice(0, 3);
  }, [liveFoods]);

  // Special Thali feature from real backend menu
  const specialThali = useMemo(
    () =>
      liveFoods.find((f) => /thali/i.test(f.name) || f.isChefSpecial) ||
      liveFoods[3] ||
      liveFoods[0] ||
      null,
    [liveFoods]
  );

  // Trending on Campus: real popular / chef-special items (excluding already shown hot deals)
  const trendingItems = useMemo(() => {
    const usedIds = new Set(hotDeals.map((d) => d.id));
    const popular = liveFoods.filter((f) => (f.isPopular || f.isChefSpecial) && !usedIds.has(f.id));
    const rest = liveFoods.filter((f) => !usedIds.has(f.id) && !popular.some((p) => p.id === f.id));
    return [...popular, ...rest].slice(0, 4);
  }, [liveFoods, hotDeals]);

  // Real active Meal Pass calculation from StudentContext
  const activeSub = user?.subscription;
  const hasActivePass = Boolean(
    student.isPlusMember && activeSub?.isActive && activeSub.endDate && new Date(activeSub.endDate) > new Date()
  );

  const passLimit = useMemo(() => {
    if (!activeSub) return 8;
    const planType = (activeSub.planType || '').toLowerCase();
    const planName = (activeSub.plan || '').toLowerCase();
    if (planType === 'weekly' || planName.includes('weekly') || planName.includes('snack')) return 7;
    if (
      planType === '3-month' ||
      planType === 'semester' ||
      planName.includes('3-month') ||
      planName.includes('three') ||
      planName.includes('semester')
    )
      return 20;
    return 8;
  }, [activeSub]);

  const handleAddThali = () => {
    if (!specialThali) return;
    addToCart(specialThali, 1);
    showToast(`${specialThali.name} (₹${specialThali.price}) added to box`);
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg lg:py-gutter-xl flex flex-col gap-gutter-xl lg:gap-section">
      {/* 1. Unified Full-Width Promotional Hero Carousel */}
      <section id="unified-hero-section" aria-label="Featured campus promotions">
        {loadingDeals && heroSlides.length === 0 ? (
          <div className="h-64 sm:h-72 lg:h-80 rounded-xl bg-redesign-light-surface-low dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border animate-pulse" />
        ) : (
          <HeroCarousel slides={heroSlides} />
        )}
      </section>

      {/* 2. Conditional Meal Pass Section (ONLY visible when student has an active pass) */}
      {hasActivePass && activeSub && (
        <section id="meal-pass-section" aria-label="Active Meal Pass status">
          <MealPassCard
            planName={activeSub.plan || 'Campus Meal Pass'}
            validTill={student.plusExpiry}
            usedCount={activeSub.subscriptionUsageCount || 0}
            totalLimit={passLimit}
            savingsLabel={passLimit === 7 ? 'Flat ₹10 OFF daily' : '15% OFF up to ₹20'}
            primaryActionLabel="Order Now"
            variant="banner"
          />
        </section>
      )}

      {/* 3. Quick Categories (3x3 Mobile Grid / 9-col Desktop Strip) */}
      <section id="categories" aria-labelledby="categories-heading" className="flex flex-col gap-gutter-sm lg:gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 id="categories-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
            Quick Categories
          </h2>
          <Link to="/menu" className="font-label text-label-sm text-apple-blue-brand dark:text-apple-blue-bright">
            All 9 Categories
          </Link>
        </div>
        <CategoryGrid />
      </section>

      {/* 4. Today's Hot Deals + Exam Survival Spotlight */}
      <section id="deals" aria-labelledby="hot-deals-heading" className="flex flex-col gap-gutter-sm lg:gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs lg:gap-gutter-sm min-w-0">
            <h2 id="hot-deals-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface truncate">
              Today&apos;s Hot Deals
            </h2>
            <span className="inline-flex items-center gap-1 px-gutter-xs lg:px-gutter-sm py-0.5 rounded-full bg-berry-soft text-berry-on-soft font-mono text-mono-sm tabular-nums shrink-0">
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">timer</span>
              <span>{countdown}</span>
            </span>
          </div>
          <Link to="/menu" className="font-label text-label-sm text-indigo-brand dark:text-indigo-bright shrink-0">
            See all
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-sm lg:gap-gutter-lg items-stretch">
          {/* 3 Deal Cards */}
          <div className="lg:col-span-9 grid grid-cols-2 md:grid-cols-3 gap-gutter-sm lg:gap-gutter-md items-stretch">
            {isLoadingMenu ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-64 rounded-xl bg-redesign-light-surface-low dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border animate-pulse"
                />
              ))
            ) : hotDeals.length > 0 ? (
              hotDeals.map((item, idx) => (
                <div key={item.id} className={idx === 2 ? 'hidden md:block h-full' : 'h-full'}>
                  <BunkProductCard
                    item={item}
                    badgeTone={idx === 0 ? 'mint' : idx === 1 ? 'berry' : 'mint'}
                  />
                </div>
              ))
            ) : (
              <div className="col-span-full p-gutter-xl rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border text-center">
                <p className="text-body-md text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                  No menu items available right now. Check back shortly.
                </p>
              </div>
            )}

            {/* Mobile 4th card slot: Exam Survival Spotlight */}
            <article className="md:hidden h-full p-gutter-sm rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col justify-between gap-gutter-xs">
              <div className="relative rounded-lg overflow-hidden bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high">
                <img
                  src="/assets/stitch/exam-survival-kit.jpg"
                  alt="Exam survival kit with cold coffee, snacks, and stationery"
                  className="w-full h-36 object-cover"
                />
                <span className="absolute top-1.5 left-1.5 px-gutter-xs py-0.5 rounded-full bg-mint-soft text-mint-on-soft font-label text-[11px]">
                  EXAM KIT
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-label-sm text-indigo-brand dark:text-indigo-bright">Late Night</span>
                <h3 className="font-title text-title-sm text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                  All-Nighter Fuel
                </h3>
                <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                  Coffee &amp; snacks
                </p>
              </div>
              <Link
                to="/menu?cat=cafe"
                className="w-full inline-flex items-center justify-center px-gutter-sm py-1.5 rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm active:scale-95 transition-transform"
              >
                Explore Cafe
              </Link>
            </article>
          </div>

          {/* Desktop/Tablet Exam Survival Spotlight (3 cols) */}
          <article className="hidden md:flex lg:col-span-3 h-full p-gutter-md rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex-col justify-between gap-gutter-sm transition-colors duration-200">
            <div className="relative rounded-lg overflow-hidden bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high">
              <img
                src="/assets/stitch/exam-survival-kit.jpg"
                alt="Exam survival kit with cold coffee, snacks, and stationery"
                className="w-full h-44 object-cover"
              />
              <span className="absolute top-2 left-2 px-gutter-sm py-0.5 rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm">
                EXAM FUEL
              </span>
              <span className="absolute top-2 right-2 px-gutter-sm py-0.5 rounded-full bg-redesign-dark-surface/90 font-mono text-mono-sm text-indigo-bright">
                CAMPUS
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="text-label-sm text-indigo-brand dark:text-indigo-bright">Study Break</span>
              <h3 className="font-title text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                All-Nighter Fuel
              </h3>
              <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                Chilled brews, maggi, rolls &amp; quick snacks for study sessions.
              </p>
            </div>
            <Link
              to="/menu?cat=cafe"
              className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-xs rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm transition-transform duration-tap-feedback ease-tap-feedback active:scale-95"
            >
              Shop Brews &amp; Snacks
            </Link>
          </article>
        </div>
      </section>

      {/* 5. Today's Special Thali */}
      {specialThali && (
        <section aria-label="Today's Special Thali">
          <article className="p-gutter-md lg:p-gutter-lg rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md lg:gap-gutter-lg transition-colors duration-200">
            <div className="flex items-center gap-gutter-md lg:gap-gutter-lg min-w-0">
              <img
                src={specialThali.image || '/assets/stitch/special-campus-thali.jpg'}
                alt={specialThali.name}
                className="w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-lg object-cover shrink-0"
              />
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-gutter-xs">
                  <span className="px-gutter-sm py-0.5 rounded-full bg-indigo-soft text-indigo-on-soft font-label text-label-sm">
                    SPECIAL PICK
                  </span>
                  {specialThali.originalPrice && specialThali.originalPrice > specialThali.price && (
                    <span className="px-gutter-sm py-0.5 rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm tabular-nums">
                      {Math.round(((specialThali.originalPrice - specialThali.price) / specialThali.originalPrice) * 100)}% OFF
                    </span>
                  )}
                </div>
                <h2 className="font-headline text-title-md lg:text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface truncate">
                  {specialThali.name}
                </h2>
                <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant line-clamp-2">
                  {specialThali.description || `${specialThali.station} · Freshly packed in ${specialThali.prepTime}`}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-gutter-lg w-full sm:w-auto pt-gutter-xs sm:pt-0 border-t sm:border-t-0 border-redesign-light-border dark:border-redesign-dark-border shrink-0">
              <div className="flex items-baseline gap-gutter-xs">
                <span className="font-headline text-headline-md lg:text-headline-lg text-redesign-light-on-surface dark:text-redesign-dark-on-surface tabular-nums">
                  ₹{specialThali.price}
                </span>
                {specialThali.originalPrice && specialThali.originalPrice > specialThali.price && (
                  <span className="text-body-sm line-through text-redesign-light-on-variant dark:text-redesign-dark-on-variant tabular-nums">
                    ₹{specialThali.originalPrice}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleAddThali}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg lg:px-gutter-xl py-1.5 lg:py-gutter-sm rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright font-label text-label-sm lg:text-label-lg transition-transform duration-tap-feedback ease-tap-feedback active:scale-95"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
                <span>Add</span>
              </button>
            </div>
          </article>
        </section>
      )}

      {/* 6. Trending on Campus (Real popular backend items) */}
      <section id="trending-section" aria-labelledby="trending-heading" className="flex flex-col gap-gutter-sm lg:gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs lg:gap-gutter-sm">
            <h2 id="trending-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
              Trending on Campus
            </h2>
            <span className="px-gutter-sm py-0.5 rounded-full bg-indigo-soft text-indigo-on-soft font-label text-label-sm">
              Popular
            </span>
          </div>
          <Link to="/menu" className="font-label text-label-sm text-apple-blue-brand dark:text-apple-blue-bright">
            View All
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm lg:gap-gutter-lg items-stretch">
          {trendingItems.map((item, idx) => (
            <BunkProductCard
              key={item.id}
              item={item}
              horizontal
              badgeTone={idx % 3 === 0 ? 'blue' : idx % 3 === 1 ? 'mint' : 'berry'}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
