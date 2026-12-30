import React from 'react';
import { Link } from 'react-router-dom';

export const BunkBoxFooter: React.FC = () => {
  return (
    <footer className="border-t border-redesign-light-border dark:border-redesign-dark-border bg-redesign-light-surface dark:bg-redesign-dark-surface transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-gutter-md lg:py-gutter-lg flex flex-wrap items-center justify-between gap-gutter-sm lg:gap-gutter-md">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <div className="w-6 h-6 lg:w-7 lg:h-7 rounded-md overflow-hidden bg-redesign-dark-surface border border-redesign-dark-border flex items-center justify-center shrink-0">
            <img
              src="/assets/stitch/bunkbox-logo.png"
              alt="BUNKBOX logo"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-headline text-title-sm lg:text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
            BUNKBOX
          </span>
          <span className="hidden sm:inline text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
            Your Campus. Your Essentials. One Box.
          </span>
        </div>

        <div className="flex items-center gap-gutter-lg text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant shrink-0">
          <Link to="/rewards-plus" className="hidden sm:inline hover:text-indigo-brand dark:hover:text-indigo-bright transition-colors">
            Meal Pass
          </Link>
          <Link to="/menu" className="hidden sm:inline hover:text-indigo-brand dark:hover:text-indigo-bright transition-colors">
            Categories
          </Link>
          <Link to="/owner" className="font-label text-label-sm sm:text-body-sm text-apple-blue-brand dark:text-apple-blue-bright hover:underline">
            Owner Promotions
          </Link>
        </div>
      </div>
    </footer>
  );
};
