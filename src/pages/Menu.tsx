import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAdminKitchen } from '../context/AdminKitchenContext';
import { MenuItem } from '../data/mockData';
import { BUNKBOX_CATEGORIES, CategoryGrid } from '../components/bunkbox/CategoryGrid';
import { BunkProductCard } from '../components/bunkbox/BunkProductCard';
import { CampusSearchBar } from '../components/bunkbox/CampusSearchBar';

type AisleKey = 'all' | 'food' | 'campus' | 'night';

const matchesCategory = (item: MenuItem, keywords: string[]) => {
  const hay = `${item.name} ${item.category} ${item.description}`.toLowerCase();
  return keywords.some((kw) => {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(hay);
  });
};

export const Menu: React.FC = () => {
  const { menuItems, isLoadingMenu } = useAdminKitchen();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialCat = searchParams.get('cat') || 'all';

  const [query, setQuery] = useState(initialQuery);
  const [aisle, setAisle] = useState<AisleKey>('all');
  const [selectedCat, setSelectedCat] = useState(initialCat);
  const [vegOnly, setVegOnly] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    const c = searchParams.get('cat') || 'all';
    setQuery(q);
    setSelectedCat(c);
  }, [searchParams]);

  // Clean storefront list (exclude internal test-token rows)
  const realFoods = useMemo(
    () => menuItems.filter((item) => item.price > 0 && !/test token/i.test(item.name)),
    [menuItems]
  );

  // Compute real counts per Stitch category
  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cat of BUNKBOX_CATEGORIES) {
      map[cat.id] = realFoods.filter((f) => matchesCategory(f, cat.matchKeywords)).length;
    }
    return map;
  }, [realFoods]);

  const filteredFoods = useMemo(() => {
    return realFoods.filter((item) => {
      if (vegOnly && !item.isVeg) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${item.name} ${item.category} ${item.description} ${item.station}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedCat && selectedCat !== 'all') {
        const def = BUNKBOX_CATEGORIES.find((c) => c.id === selectedCat);
        if (def) return matchesCategory(item, def.matchKeywords);
      }
      return true;
    });
  }, [realFoods, query, selectedCat, vegOnly]);

  const foodAisleItems = useMemo(
    () =>
      filteredFoods.filter((f) => {
        if (selectedCat && selectedCat !== 'all') return true;
        const isNight = matchesCategory(f, ['ice', 'sundae', 'waffle', 'dessert', 'sweet', 'brownie', 'cake']);
        return !isNight;
      }),
    [filteredFoods, selectedCat]
  );

  const nightAisleItems = useMemo(
    () =>
      filteredFoods.filter((f) =>
        matchesCategory(f, ['ice', 'sundae', 'waffle', 'dessert', 'sweet', 'brownie', 'cake', 'coffee', 'maggi'])
      ),
    [filteredFoods]
  );

  const campusAisleItems = useMemo(
    () =>
      filteredFoods.filter((f) =>
        matchesCategory(f, ['stationery', 'pen', 'notebook', 'highlighter', 'print', 'xerox', 'kit', 'essential'])
      ),
    [filteredFoods]
  );

  const handleSelectCat = (catId: string) => {
    setSelectedCat(catId);
    const next = new URLSearchParams(searchParams);
    if (catId === 'all') next.delete('cat');
    else next.set('cat', catId);
    setSearchParams(next, { replace: true });
    if (catId !== 'all') {
      const def = BUNKBOX_CATEGORIES.find((c) => c.id === catId);
      if (def) setAisle(def.aisle);
    } else {
      setAisle('all');
    }
  };

  const handleSearch = (val: string) => {
    setQuery(val);
    const next = new URLSearchParams(searchParams);
    if (val.trim()) next.set('q', val.trim());
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const aisleTabs: { key: AisleKey; label: string }[] = [
    { key: 'all', label: 'All Aisles' },
    { key: 'food', label: 'Food & Brews' },
    { key: 'campus', label: 'Campus Essentials' },
    { key: 'night', label: 'Late Night' },
  ];

  const activeCatDef = BUNKBOX_CATEGORIES.find((c) => c.id === selectedCat);

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg lg:py-gutter-xl flex flex-col gap-gutter-xl lg:gap-section">
      {/* Page Heading & Filter Chips */}
      <section aria-labelledby="categories-page-title" className="flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <h1 id="categories-page-title" className="font-headline text-headline-lg text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                {activeCatDef ? activeCatDef.label : 'All Categories'}
              </h1>
              <span className="px-gutter-sm py-0.5 rounded-full bg-indigo-soft text-indigo-on-soft font-label text-label-sm tabular-nums shrink-0">
                {filteredFoods.length} items
              </span>
            </div>
            <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
              Freshly prepared menu items from BunkBox campus counters
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs">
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

            <button
              type="button"
              onClick={() => setVegOnly((v) => !v)}
              aria-pressed={vegOnly}
              className={`px-gutter-md py-1.5 rounded-full font-label text-label-sm inline-flex items-center gap-1.5 transition-colors border ${
                vegOnly
                  ? 'bg-mint-soft text-mint-on-soft border-mint-brand/40'
                  : 'bg-redesign-light-surface-low dark:bg-redesign-dark-surface-card text-redesign-light-on-variant dark:text-redesign-dark-on-variant border-redesign-light-border dark:border-redesign-dark-border'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-green-deep" />
              <span>Veg Only</span>
            </button>
          </div>
        </div>

        <CampusSearchBar value={query} onChange={handleSearch} onSubmit={handleSearch} className="hidden sm:flex max-w-lg" />
      </section>

      {/* 3x3 Mobile / 9-Col Desktop Category Tiles */}
      <section aria-label="Browse by aisle">
        <CategoryGrid
          counts={categoryCounts}
          selectedId={selectedCat}
          onSelect={handleSelectCat}
          showCounts
        />
      </section>

      {isLoadingMenu ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-md">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-xl bg-redesign-light-surface-low dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border animate-pulse"
            />
          ))}
        </div>
      ) : (
        <>
          {/* Food & Brews Aisle */}
          {(aisle === 'all' || aisle === 'food') && (
            <section id="food-aisle" aria-labelledby="food-aisle-heading" className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 id="food-aisle-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                  Meals, Pizza &amp; Brews
                </h2>
                <span className="font-label text-label-sm text-mint-brand dark:text-mint-soft tabular-nums">
                  {foodAisleItems.length} available
                </span>
              </div>

              {foodAisleItems.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-md items-stretch">
                  {foodAisleItems.map((item) => (
                    <BunkProductCard key={item.id} item={item} />
                  ))}
                </div>
              ) : (
                <div className="p-gutter-xl rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border text-center flex flex-col items-center gap-gutter-xs">
                  <span className="material-symbols-outlined text-headline-lg text-redesign-light-on-variant dark:text-redesign-dark-on-variant" aria-hidden="true">
                    search_off
                  </span>
                  <h3 className="font-title text-title-md">No matching items in this aisle</h3>
                  <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                    {activeCatDef && ['stationery', 'printing', 'essentials'].includes(activeCatDef.id)
                      ? `${activeCatDef.label} items haven't been added to the campus catalog yet.`
                      : 'Try clearing your search or selecting another category.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectCat('all');
                      handleSearch('');
                      setVegOnly(false);
                    }}
                    className="mt-2 px-gutter-lg py-1.5 rounded-full bg-indigo-brand text-indigo-on-brand font-label text-label-sm"
                  >
                    Show All Items
                  </button>
                </div>
              )}
            </section>
          )}

          {/* Campus Essentials Aisle (Honest empty state when no backend non-food catalog exists) */}
          {(aisle === 'all' || aisle === 'campus') && (
            <section id="campus-aisle" aria-labelledby="campus-aisle-heading" className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 id="campus-aisle-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                  Stationery, Printing &amp; Essentials
                </h2>
                <span className="font-label text-label-sm text-indigo-brand dark:text-indigo-bright">
                  Campus Store
                </span>
              </div>

              {campusAisleItems.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  {campusAisleItems.map((item) => (
                    <BunkProductCard key={item.id} item={item} horizontal />
                  ))}
                </div>
              ) : (
                <div className="p-gutter-lg rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-dashed border-redesign-light-border dark:border-redesign-dark-border flex flex-col sm:flex-row items-center gap-gutter-md">
                  <img
                    src="/assets/stitch/all-nighter-study-kit.jpg"
                    alt="Campus stationery preview"
                    className="w-24 h-24 rounded-lg object-cover shrink-0 opacity-85"
                  />
                  <div className="flex-1 text-center sm:text-left flex flex-col gap-1">
                    <span className="font-label text-label-sm text-indigo-brand dark:text-indigo-bright">
                      Catalog Expansion
                    </span>
                    <h3 className="font-title text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                      Stationery &amp; Printing Coming Soon
                    </h3>
                    <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                      No stationery, printing, or hostel essential items are currently stocked in the backend catalog. All live campus food items are available above.
                    </p>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Late Night Aisle */}
          {(aisle === 'all' || aisle === 'night') && (
            <section id="night-aisle" aria-labelledby="night-aisle-heading" className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 id="night-aisle-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                  Late Night Cravings &amp; Brews
                </h2>
                <span className="font-label text-label-sm text-berry-brand dark:text-berry-soft tabular-nums">
                  {nightAisleItems.length} items
                </span>
              </div>

              {nightAisleItems.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  {nightAisleItems.slice(0, 6).map((item) => (
                    <BunkProductCard key={item.id} item={item} horizontal badgeTone="berry" />
                  ))}
                </div>
              ) : (
                <div className="p-gutter-lg rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border text-center text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                  No dessert or late-night items matched your current filter.
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
};
