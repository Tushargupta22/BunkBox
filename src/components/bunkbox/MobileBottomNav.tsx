import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const TABS = [
  { label: 'Home', to: '/', icon: 'home', match: ['/', '/home'] },
  { label: 'Categories', to: '/menu', icon: 'grid_view', match: ['/menu', '/categories'] },
  { label: 'Meal Pass', to: '/rewards-plus', icon: 'confirmation_number', match: ['/rewards-plus', '/meal-pass'] },
  { label: 'Orders', to: '/track-order', icon: 'receipt_long', match: ['/track-order', '/orders'] },
  { label: 'Profile', to: '/profile', icon: 'person', match: ['/profile'] },
];

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();

  const isActive = (matches: string[]) =>
    matches.some((m) => (m === '/' ? location.pathname === '/' : location.pathname.startsWith(m)));

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-redesign-light-surface/95 dark:bg-redesign-dark-surface/95 backdrop-blur border-t border-redesign-light-border dark:border-redesign-dark-border transition-colors duration-200"
    >
      <div className="grid grid-cols-5 py-gutter-xs px-gutter-xs">
        {TABS.map((tab) => {
          const active = isActive(tab.match);
          return (
            <Link
              key={tab.to}
              to={tab.to}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors duration-150 ${
                active
                  ? 'text-indigo-brand dark:text-indigo-bright'
                  : 'text-redesign-light-on-variant dark:text-redesign-dark-on-variant'
              }`}
            >
              <span
                className="material-symbols-outlined text-title-md"
                style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                {tab.icon}
              </span>
              <span className="font-label text-[11px] leading-[14px] font-bold whitespace-nowrap">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
