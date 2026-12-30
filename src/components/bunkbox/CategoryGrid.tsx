import React from 'react';
import { Link } from 'react-router-dom';

export interface BunkCategoryDef {
  id: string;
  label: string;
  shortLabel: string;
  icon: string;
  tone: 'indigo' | 'mint' | 'berry' | 'blue';
  aisle: 'food' | 'campus' | 'night';
  matchKeywords: string[];
  subtitleFallback: string;
}

export const BUNKBOX_CATEGORIES: BunkCategoryDef[] = [
  { id: 'meals', label: 'Meals & Thalis', shortLabel: 'Meals', icon: 'lunch_dining', tone: 'indigo', aisle: 'food', matchKeywords: ['thali', 'meal', 'combo', 'rice', 'paratha', 'bowl', 'curry', 'paneer', 'dal', 'biryani'], subtitleFallback: 'Fresh thalis' },
  { id: 'cafe', label: 'Cafe & Brews', shortLabel: 'Cafe', icon: 'local_cafe', tone: 'mint', aisle: 'food', matchKeywords: ['coffee', 'tea', 'chai', 'cafe', 'brew', 'shake', 'mocha', 'latte'], subtitleFallback: 'Hot & cold' },
  { id: 'fast-food', label: 'Fast Food', shortLabel: 'Fast Food', icon: 'fastfood', tone: 'berry', aisle: 'food', matchKeywords: ['burger', 'fries', 'sandwich', 'roll', 'maggi', 'noodle', 'pasta', 'momos', 'spring', 'manchurian', 'snack', 'garlic'], subtitleFallback: 'Quick bites' },
  { id: 'pizza', label: 'Pizza', shortLabel: 'Pizza', icon: 'local_pizza', tone: 'berry', aisle: 'food', matchKeywords: ['pizza', 'margherita', 'farmhouse'], subtitleFallback: 'Baked fresh' },
  { id: 'ice-cream', label: 'Ice Cream', shortLabel: 'Ice Cream', icon: 'icecream', tone: 'mint', aisle: 'night', matchKeywords: ['ice', 'sundae', 'waffle', 'dessert', 'sweet', 'brownie', 'cake'], subtitleFallback: 'Chilled treats' },
  { id: 'beverages', label: 'Beverages', shortLabel: 'Beverages', icon: 'local_bar', tone: 'blue', aisle: 'food', matchKeywords: ['beverage', 'drink', 'juice', 'soda', 'cola', 'lassi', 'cooler', 'mojito', 'water'], subtitleFallback: 'Refreshing' },
  { id: 'stationery', label: 'Stationery', shortLabel: 'Stationery', icon: 'edit_note', tone: 'blue', aisle: 'campus', matchKeywords: ['stationery', 'pen', 'notebook', 'highlighter', 'book'], subtitleFallback: 'Coming soon' },
  { id: 'printing', label: 'Printing', shortLabel: 'Printing', icon: 'print', tone: 'berry', aisle: 'campus', matchKeywords: ['print', 'xerox', 'photocopy', 'spiral'], subtitleFallback: 'Coming soon' },
  { id: 'essentials', label: 'Essentials', shortLabel: 'Essentials', icon: 'backpack', tone: 'mint', aisle: 'night', matchKeywords: ['essential', 'kit', 'study', 'hostel', 'care'], subtitleFallback: 'Coming soon' },
];

const toneClasses: Record<BunkCategoryDef['tone'], string> = {
  indigo: 'bg-indigo-soft text-indigo-on-soft',
  mint: 'bg-mint-soft text-mint-on-soft',
  berry: 'bg-berry-soft text-berry-on-soft',
  blue: 'bg-apple-blue-soft text-apple-blue-on-soft',
};

interface CategoryGridProps {
  counts?: Record<string, number>;
  selectedId?: string;
  onSelect?: (catId: string) => void;
  showCounts?: boolean;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({
  counts,
  selectedId,
  onSelect,
  showCounts = false,
}) => {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-gutter-sm">
      {BUNKBOX_CATEGORIES.map((cat) => {
        const count = counts?.[cat.id];
        const isSelected = selectedId === cat.id;
        const inner = (
          <>
            <span className={`w-9 h-9 lg:w-10 lg:h-10 rounded-full inline-flex items-center justify-center ${toneClasses[cat.tone]}`}>
              <span className="material-symbols-outlined text-title-md lg:text-headline-md" aria-hidden="true">
                {cat.icon}
              </span>
            </span>
            <span className="font-label text-label-sm text-redesign-light-on-surface dark:text-redesign-dark-on-surface leading-tight">
              {cat.label}
            </span>
            {showCounts && (
              <span className="text-[11px] leading-[14px] text-redesign-light-on-variant dark:text-redesign-dark-on-variant tabular-nums">
                {count !== undefined ? (count > 0 ? `${count} items` : 'No items yet') : cat.subtitleFallback}
              </span>
            )}
          </>
        );

        const baseClass = `p-gutter-sm lg:p-gutter-md rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border flex flex-col items-center text-center gap-gutter-xs transition-all duration-150 active:scale-95 ${
          isSelected
            ? 'border-indigo-brand dark:border-indigo-bright ring-1 ring-indigo-brand/30'
            : 'border-redesign-light-border dark:border-redesign-dark-border hover:border-indigo-brand'
        }`;

        if (onSelect) {
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelect(isSelected ? 'all' : cat.id)}
              className={baseClass}
            >
              {inner}
            </button>
          );
        }

        return (
          <Link key={cat.id} to={`/menu?cat=${cat.id}`} className={baseClass}>
            {inner}
          </Link>
        );
      })}
    </div>
  );
};
