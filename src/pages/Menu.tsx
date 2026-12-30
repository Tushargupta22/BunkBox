import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAdminKitchen } from '../context/AdminKitchenContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { MenuItem } from '../data/mockData';
import { BunkProductCard } from '../components/bunkbox/BunkProductCard';

type AisleKey = 'all' | 'food' | 'campus' | 'night';

const STITCH_CATEGORY_TILES = [
  { id: 'meals', label: 'Meals & Thalis', subtitle: '18 items', icon: 'lunch_dining', tone: 'bg-indigo-soft text-indigo-on-soft', keywords: ['thali', 'meal', 'combo', 'rice', 'paratha', 'bowl', 'curry', 'paneer', 'dal'] },
  { id: 'cafe', label: 'Cafe & Brews', subtitle: '14 items', icon: 'local_cafe', tone: 'bg-mint-soft text-mint-on-soft', keywords: ['coffee', 'tea', 'chai', 'cafe', 'brew', 'shake', 'mocha', 'latte'] },
  { id: 'fast-food', label: 'Fast Food', subtitle: '22 items', icon: 'fastfood', tone: 'bg-berry-soft text-berry-on-soft', keywords: ['burger', 'fries', 'sandwich', 'roll', 'maggi', 'noodle', 'pasta', 'momos', 'spring', 'manchurian'] },
  { id: 'pizza', label: 'Pizza', subtitle: '9 items', icon: 'local_pizza', tone: 'bg-apple-blue-soft text-apple-blue-on-soft', keywords: ['pizza', 'margherita', 'farmhouse'] },
  { id: 'ice-cream', label: 'Ice Cream', subtitle: '11 items', icon: 'icecream', tone: 'bg-berry-soft text-berry-on-soft', keywords: ['ice', 'sundae', 'waffle', 'dessert', 'brownie', 'cake'] },
  { id: 'beverages', label: 'Beverages', subtitle: '16 items', icon: 'local_bar', tone: 'bg-apple-blue-soft text-apple-blue-on-soft', keywords: ['beverage', 'drink', 'juice', 'soda', 'cola', 'lassi', 'cooler', 'mojito'] },
  { id: 'stationery', label: 'Stationery', subtitle: '24 items', icon: 'edit_note', tone: 'bg-indigo-soft text-indigo-on-soft', keywords: ['stationery', 'pen', 'notebook', 'highlighter'] },
  { id: 'printing', label: 'Printing', subtitle: 'B&W / Color', icon: 'print', tone: 'bg-mint-soft text-mint-on-soft', keywords: ['print', 'xerox', 'photocopy'] },
  { id: 'essentials', label: 'Exam Kits', subtitle: 'Open 2 AM', icon: 'nightlight', tone: 'bg-mint-soft text-mint-on-soft', keywords: ['kit', 'study', 'essential', 'hostel'] },
];

const STITCH_FOOD_CARDS = [
  {
    id: 'cat-thali',
    name: 'Deluxe Veg Thali',
    subtitle: '2 Naan, Dal & Sweet',
    badge: '32% OFF',
    badgeClass: 'bg-mint-soft text-mint-on-soft',
    price: 89,
    image: '/assets/stitch/special-campus-thali.jpg',
    category: 'Meals & Thalis',
    matchKeyword: 'thali',
  },
  {
    id: 'cat-pizza',
    name: 'Pizza & Brew Combo',
    subtitle: '8" Pizza + Cold Brew',
    badge: '40% OFF',
    badgeClass: 'bg-berry-brand text-berry-on-brand',
    price: 179,
    image: '/assets/stitch/pizza-coffee-combo.jpg',
    category: 'Pizza',
    matchKeyword: 'pizza',
  },
  {
    id: 'cat-burger',
    name: 'Smash Burger',
    subtitle: 'Double cheddar',
    badge: 'HOT',
    badgeClass: 'bg-mint-soft text-mint-on-soft',
    price: 84,
    image: '/assets/stitch/smash-burger.jpg',
    category: 'Fast Food',
    matchKeyword: 'burger',
  },
  {
    id: 'cat-coffee',
    name: 'Cold Coffee',
    subtitle: '350ml · Chilled',
    badge: '35% OFF',
    badgeClass: 'bg-berry-brand text-berry-on-brand',
    price: 65,
    image: '/assets/stitch/iced-caramel-cold-coffee.jpg',
    category: 'Cafe & Brews',
    matchKeyword: 'coffee',
  },
];

const STITCH_CAMPUS_CARDS = [
  {
    id: 'cat-study-kit',
    tag: 'Stationery',
    tagClass: 'text-indigo-brand dark:text-indigo-bright',
    name: 'All-Nighter Study Kit',
    subtitle: 'Spiral notebook + 4 pastel highlighters + gel pens',
    price: 149,
    image: '/assets/stitch/all-nighter-study-kit.jpg',
    aisle: 'campus' as const,
    matchKeyword: 'study',
  },
  {
    id: 'cat-sundae',
    tag: 'Late Night Dessert',
    tagClass: 'text-berry-brand dark:text-berry-soft',
    name: 'Choco Waffle Sundae',
    subtitle: 'Belgian chocolate + crispy waffle bowl',
    price: 75,
    image: '/assets/stitch/choco-waffle-sundae.jpg',
    aisle: 'night' as const,
    matchKeyword: 'ice cream',
  },
];

const matchesCategory = (item: MenuItem, keywords: string[]) => {
  const hay = `${item.name} ${item.category} ${item.description}`.toLowerCase();
  return keywords.some((kw) => {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(hay);
  });
};

export const Menu: React.FC = () => {
  const { menuItems } = useAdminKitchen();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialCat = searchParams.get('cat') || 'all';

  const [query, setQuery] = useState(initialQuery);
  const [aisle, setAisle] = useState<AisleKey>('all');
  const [selectedCat, setSelectedCat] = useState(initialCat);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setSelectedCat(searchParams.get('cat') || 'all');
  }, [searchParams]);

  const realFoods = useMemo(
    () => menuItems.filter((item) => item.inStock && item.price > 0 && !/test token/i.test(item.name)),
    [menuItems]
  );

  const isFiltering = Boolean(query.trim() || (selectedCat && selectedCat !== 'all'));

  const filteredFoods = useMemo(() => {
    return realFoods.filter((item) => {
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${item.name} ${item.category} ${item.description} ${item.station}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedCat && selectedCat !== 'all') {
        const def = STITCH_CATEGORY_TILES.find((c) => c.id === selectedCat);
        if (def) return matchesCategory(item, def.keywords);
      }
      return true;
    });
  }, [realFoods, query, selectedCat]);

  const handleSelectCat = (catId: string) => {
    const nextCat = selectedCat === catId ? 'all' : catId;
    setSelectedCat(nextCat);
    const next = new URLSearchParams(searchParams);
    if (nextCat === 'all') next.delete('cat');
    else next.set('cat', nextCat);
    setSearchParams(next, { replace: true });
  };

  const addStitchCard = (card: {
    id: string;
    name: string;
    price: number;
    image: string;
    category: string;
    matchKeyword: string;
  }) => {
    const liveMatch = realFoods.find((m) => m.name.toLowerCase().includes(card.matchKeyword.toLowerCase()));
    if (liveMatch) {
      addToCart(liveMatch, 1);
      showToast(`${liveMatch.name} (₹${liveMatch.price}) added to box`);
      return;
    }
    addToCart(
      {
        id: card.id,
        name: card.name,
        category: card.category,
        station: 'BunkBox Hub',
        description: card.name,
        price: card.price,
        rating: 4.8,
        reviewsCount: 100,
        prepTime: '10 min',
        isVeg: true,
        points: Math.floor(card.price / 10),
        image: card.image,
        inStock: true,
        stockCount: 25,
      },
      1
    );
    showToast(`${card.name} (₹${card.price}) added to box`);
  };

  const aisleTabs: { key: AisleKey; label: string }[] = [
    { key: 'all', label: 'All Aisles' },
    { key: 'food', label: 'Food & Brews' },
    { key: 'campus', label: 'Campus Essentials' },
    { key: 'night', label: 'Late Night' },
  ];

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-xl py-gutter-lg sm:py-gutter-xl flex flex-col gap-gutter-xl sm:gap-section">
      {/* Page Heading & Filter Chips */}
      <section aria-labelledby="categories-page-title" className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm sm:gap-gutter-md">
        <div className="flex items-baseline sm:items-start sm:flex-col justify-between gap-gutter-sm sm:gap-gutter-xs">
          <div>
            <div className="flex items-center gap-gutter-sm">
              <h1 id="categories-page-title" className="font-headline text-headline-lg text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                All Categories
              </h1>
              <span className="hidden sm:inline-flex px-gutter-sm py-0.5 rounded-full bg-indigo-soft text-indigo-on-soft font-label text-label-sm tabular-nums shrink-0">
                9 aisles
              </span>
            </div>
            <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
              Delivered to JECRC hostels &amp; blocks in 10 mins
            </p>
          </div>
          <span className="sm:hidden px-gutter-sm py-0.5 rounded-full bg-indigo-soft text-indigo-on-soft font-label text-label-sm tabular-nums shrink-0">
            9 aisles
          </span>
        </div>

        <div role="tablist" aria-label="Filter categories" className="flex items-center gap-gutter-xs overflow-x-auto pb-1 no-scrollbar">
          {aisleTabs.map((tab) => {
            const active = aisle === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setAisle(tab.key);
                  if (selectedCat !== 'all') handleSelectCat('all');
                }}
                className={`px-gutter-md py-1.5 rounded-full font-label text-label-sm whitespace-nowrap transition-colors duration-150 ${
                  active
                    ? 'bg-indigo-brand text-indigo-on-brand'
                    : 'bg-redesign-light-surface-low dark:bg-redesign-dark-surface-card text-redesign-light-on-variant dark:text-redesign-dark-on-variant border border-redesign-light-border dark:border-redesign-dark-border'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 3x3 Mobile / 9-Col Desktop Category Tiles */}
      <section aria-label="Browse by aisle" className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-gutter-sm">
        {STITCH_CATEGORY_TILES.map((cat) => {
          const isSelected = selectedCat === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectCat(cat.id)}
              className={`p-gutter-sm lg:p-gutter-md rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border flex flex-col items-center text-center gap-gutter-xs transition-all duration-150 active:scale-95 ${
                isSelected
                  ? 'border-indigo-brand dark:border-indigo-bright ring-1 ring-indigo-brand/30'
                  : 'border-redesign-light-border dark:border-redesign-dark-border hover:border-indigo-brand'
              }`}
            >
              <span className={`w-10 h-10 rounded-full inline-flex items-center justify-center ${cat.tone}`}>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {cat.icon}
                </span>
              </span>
              <span className="font-label text-label-sm text-redesign-light-on-surface dark:text-redesign-dark-on-surface leading-tight">
                {cat.label}
              </span>
              <span className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant tabular-nums">
                {cat.subtitle}
              </span>
            </button>
          );
        })}
      </section>

      {/* Food & Brews Aisle */}
      {(aisle === 'all' || aisle === 'food') && (
        <section id="food-aisle" aria-labelledby="food-aisle-heading" className="flex flex-col gap-gutter-sm sm:gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 id="food-aisle-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
              Meals, Pizza &amp; Brews
            </h2>
            <span className="font-label text-label-sm text-mint-brand dark:text-mint-soft">
              {isFiltering ? `${filteredFoods.length} items` : 'Freshly packed'}
            </span>
          </div>

          {isFiltering ? (
            filteredFoods.length > 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-md items-stretch">
                {filteredFoods.map((item) => (
                  <BunkProductCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div className="p-gutter-lg rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border text-center flex flex-col items-center gap-gutter-sm">
                <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                  No matching items found.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    handleSelectCat('all');
                    setQuery('');
                    setSearchParams({}, { replace: true });
                  }}
                  className="px-gutter-md py-1 rounded-full bg-indigo-brand text-indigo-on-brand font-label text-label-sm"
                >
                  Show All
                </button>
              </div>
            )
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-md items-stretch">
              {STITCH_FOOD_CARDS.map((card) => (
                <article
                  key={card.id}
                  className="h-full p-gutter-sm lg:p-gutter-md rounded-xl bg-redesign-light-surface dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col justify-between gap-gutter-xs"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="relative rounded-lg overflow-hidden bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high">
                      <img src={card.image} alt={card.name} className="w-full h-28 lg:h-40 object-cover" />
                      <span className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full font-label text-label-sm ${card.badgeClass}`}>
                        {card.badge}
                      </span>
                    </div>
                    <h3 className="font-title text-title-sm lg:text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                      {card.name}
                    </h3>
                    <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                      {card.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-title text-title-sm lg:text-title-md tabular-nums">₹{card.price}</span>
                    <button
                      type="button"
                      onClick={() => addStitchCard(card)}
                      className="px-gutter-sm lg:px-gutter-md py-1 rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright font-label text-label-sm active:scale-95 transition-transform"
                    >
                      + Add
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Stationery & Exam Kits */}
      {(aisle === 'all' || aisle === 'campus' || aisle === 'night') && (
        <section id="campus-aisle" aria-labelledby="campus-aisle-heading" className="flex flex-col gap-gutter-sm sm:gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 id="campus-aisle-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
              Stationery &amp; Exam Kits
            </h2>
            <span className="font-label text-label-sm text-indigo-brand dark:text-indigo-bright">
              Lab &amp; Hostel
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm lg:gap-gutter-lg">
            {STITCH_CAMPUS_CARDS.filter((c) => aisle === 'all' || c.aisle === aisle).map((card) => (
              <article
                key={card.id}
                className="p-gutter-sm lg:p-gutter-md rounded-xl bg-redesign-light-surface dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex items-center gap-gutter-sm lg:gap-gutter-md"
              >
                <img src={card.image} alt={card.name} className="w-20 h-20 lg:w-24 lg:h-24 rounded-lg object-cover shrink-0" />
                <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                  <span className={`font-label text-label-sm ${card.tagClass}`}>{card.tag}</span>
                  <h3 className="font-title text-title-sm lg:text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                    {card.name}
                  </h3>
                  <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                    {card.subtitle}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-title text-title-sm lg:text-title-md tabular-nums">₹{card.price}</span>
                    <button
                      type="button"
                      onClick={() =>
                        addStitchCard({
                          id: card.id,
                          name: card.name,
                          price: card.price,
                          image: card.image,
                          category: card.tag,
                          matchKeyword: card.matchKeyword,
                        })
                      }
                      className="px-gutter-sm lg:px-gutter-md py-1 rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright font-label text-label-sm active:scale-95 transition-transform"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
