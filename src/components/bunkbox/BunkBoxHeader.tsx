import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { ThemeToggle } from './ThemeToggle';
import { CampusSearchBar } from './CampusSearchBar';

const NAV_ITEMS = [
  { label: 'Home', to: '/', match: ['/','/home'] },
  { label: 'Categories', to: '/menu', match: ['/menu', '/categories'] },
  { label: 'Meal Pass', to: '/rewards-plus', match: ['/rewards-plus', '/meal-pass'] },
  { label: 'Orders', to: '/track-order', match: ['/track-order', '/orders'] },
  { label: 'Profile', to: '/profile', match: ['/profile'] },
];

export const BunkBoxHeader: React.FC = () => {
  const location = useLocation();
  const { itemCount, setIsCartDrawerOpen } = useCart();
  const { showToast } = useToast();

  const isNavActive = (matches: string[]) =>
    matches.some((m) => (m === '/' ? location.pathname === '/' : location.pathname.startsWith(m)));

  return (
    <header className="sticky top-0 z-30 bg-redesign-light-surface/95 dark:bg-redesign-dark-surface/95 backdrop-blur border-b border-redesign-light-border dark:border-redesign-dark-border transition-colors duration-200">
      {/* Mobile Header (< sm) */}
      <div className="sm:hidden px-gutter-md pt-gutter-md pb-gutter-sm flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-xs">
          <Link to="/" className="flex items-center gap-gutter-sm min-w-0">
            <div className="w-9 h-9 rounded-lg overflow-hidden bg-redesign-dark-surface border border-redesign-dark-border flex items-center justify-center shrink-0">
              <img
                src="/assets/stitch/bunkbox-logo.png"
                alt="BUNKBOX logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-gutter-xs">
                <span className="font-headline text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface tracking-tight">
                  BUNKBOX
                </span>
                <span className="px-gutter-xs py-0.5 rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm tabular-nums">
                  10 min
                </span>
              </div>
              <span className="flex items-center gap-0.5 text-left min-w-0">
                <span className="material-symbols-outlined text-title-sm text-indigo-brand dark:text-indigo-bright shrink-0" aria-hidden="true">
                  location_on
                </span>
                <span className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant truncate">
                  Campus Hub · Block B
                </span>
                <span className="material-symbols-outlined text-title-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant shrink-0" aria-hidden="true">
                  keyboard_arrow_down
                </span>
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-gutter-xs shrink-0">
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => showToast('All caught up on campus notifications', 'info')}
              aria-label="Notifications"
              className="relative inline-flex items-center justify-center w-8 h-8 rounded-full bg-redesign-light-surface-low dark:bg-redesign-dark-surface-card text-redesign-light-on-surface dark:text-redesign-dark-on-surface border border-redesign-light-border dark:border-redesign-dark-border transition-colors duration-200 active:scale-95"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                notifications
              </span>
              <span
                role="status"
                aria-label="Campus updates"
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-berry-brand dark:bg-berry-soft"
              />
            </button>
            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(true)}
              aria-label={`Open cart with ${itemCount} items`}
              className="inline-flex items-center gap-1 px-gutter-sm py-1.5 rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright transition-colors duration-200 active:scale-95"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                shopping_bag
              </span>
              <span
                role="status"
                className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm tabular-nums"
              >
                {itemCount}
              </span>
            </button>
          </div>
        </div>
        <CampusSearchBar compact className="w-full" />
      </div>

      {/* Tablet & Desktop Header (>= sm) */}
      <div className="hidden sm:flex max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-gutter-md items-center justify-between gap-gutter-sm lg:gap-gutter-lg">
        <Link to="/" className="flex items-center gap-gutter-sm md:gap-gutter-md min-w-0 shrink-0">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-redesign-dark-surface border border-redesign-dark-border flex items-center justify-center shrink-0">
            <img
              src="/assets/stitch/bunkbox-logo.png"
              alt="BUNKBOX logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-gutter-xs">
              <span className="font-headline text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface tracking-tight">
                BUNKBOX
              </span>
              <span className="px-gutter-xs py-0.5 rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm tabular-nums">
                10 min
              </span>
            </div>
            <span className="flex items-center gap-gutter-xs text-left min-w-0">
              <span className="material-symbols-outlined text-title-sm text-indigo-brand dark:text-indigo-bright shrink-0" aria-hidden="true">
                location_on
              </span>
              <span className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant truncate max-w-[160px]">
                BunkBox · Central Hub
              </span>
              <span className="material-symbols-outlined text-title-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant shrink-0" aria-hidden="true">
                keyboard_arrow_down
              </span>
            </span>
          </div>
        </Link>

        <CampusSearchBar className="flex-1 max-w-md min-w-0" />

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-gutter-lg shrink-0">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.match);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`font-label text-label-lg whitespace-nowrap transition-colors duration-150 ${
                  active
                    ? 'text-indigo-brand dark:text-indigo-bright'
                    : 'text-redesign-light-on-variant dark:text-redesign-dark-on-variant hover:text-redesign-light-on-surface dark:hover:text-redesign-dark-on-surface'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => showToast('All caught up on campus notifications', 'info')}
            aria-label="Notifications"
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-redesign-light-surface-low dark:bg-redesign-dark-surface-card text-redesign-light-on-surface dark:text-redesign-dark-on-surface border border-redesign-light-border dark:border-redesign-dark-border transition-colors duration-200 active:scale-95"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              notifications
            </span>
            <span
              role="status"
              aria-label="Campus updates"
              className="absolute top-2 right-2 w-2 h-2 rounded-full bg-berry-brand dark:bg-berry-soft"
            />
          </button>
          <button
            id="header-cart-btn"
            type="button"
            onClick={() => setIsCartDrawerOpen(true)}
            aria-label={`Open cart with ${itemCount} items`}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright transition-colors duration-200 active:scale-95"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              shopping_bag
            </span>
            <span className="hidden md:inline font-label text-label-lg tabular-nums">Cart</span>
            <span
              id="cart-count-badge"
              role="status"
              className="inline-flex items-center justify-center min-w-5 h-5 px-gutter-xs rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm tabular-nums"
            >
              {itemCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
