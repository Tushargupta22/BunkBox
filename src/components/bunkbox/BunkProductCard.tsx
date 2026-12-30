import React from 'react';
import { MenuItem } from '../../data/mockData';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

interface BunkProductCardProps {
  item: MenuItem;
  badgeText?: string;
  badgeTone?: 'mint' | 'berry' | 'blue' | 'indigo';
  compact?: boolean;
  horizontal?: boolean;
}

export const BunkProductCard: React.FC<BunkProductCardProps> = ({
  item,
  badgeText,
  badgeTone = 'mint',
  compact = false,
  horizontal = false,
}) => {
  const { items, addToCart, updateQuantity } = useCart();
  const { showToast } = useToast();

  const cartEntry = items.find((ci) => ci.item.id === item.id);
  const qty = cartEntry?.quantity ?? 0;

  const discountPct =
    item.originalPrice && item.originalPrice > item.price
      ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
      : 0;

  const computedBadge = badgeText || (discountPct >= 5 ? `${discountPct}% OFF` : item.isChefSpecial ? 'SPECIAL' : item.isPopular ? 'HOT' : undefined);

  const badgeClass =
    badgeTone === 'berry'
      ? 'bg-berry-brand text-berry-on-brand'
      : badgeTone === 'blue'
      ? 'bg-apple-blue-brand text-apple-blue-on-brand'
      : badgeTone === 'indigo'
      ? 'bg-indigo-soft text-indigo-on-soft'
      : 'bg-mint-soft text-mint-on-soft';

  const handleAdd = () => {
    addToCart(item, 1);
    showToast(`${item.name} (₹${item.price}) added to box`);
  };

  if (horizontal) {
    return (
      <article className="h-full p-gutter-md rounded-xl bg-redesign-light-surface dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex items-center gap-gutter-md transition-colors duration-200">
        <div className="relative rounded-lg overflow-hidden bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high shrink-0">
          <img
            src={item.image || '/assets/stitch/smash-burger.jpg'}
            alt={item.name}
            loading="lazy"
            onError={(e) => {
              const target = e.currentTarget;
              if (!target.src.endsWith('/assets/stitch/smash-burger.jpg')) {
                target.src = '/assets/stitch/smash-burger.jpg';
              }
            }}
            className="w-24 h-24 sm:w-28 sm:h-28 object-cover"
          />
          {computedBadge && (
            <span className={`absolute top-1.5 left-1.5 px-gutter-xs py-0.5 rounded-full font-label text-[11px] leading-[14px] ${badgeClass}`}>
              {computedBadge}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-xs">
            <span className="font-label text-label-sm text-indigo-brand dark:text-indigo-bright truncate">
              {item.category}
            </span>
            <span className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant shrink-0">
              {item.prepTime}
            </span>
          </div>
          <h3 className="font-title text-title-sm sm:text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface truncate">
            {item.name}
          </h3>
          <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant line-clamp-1">
            {item.description}
          </p>
          <div className="flex items-center justify-between pt-gutter-xs gap-2">
            <div className="flex items-baseline gap-gutter-xs">
              <span className="font-title text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface tabular-nums">
                ₹{item.price}
              </span>
              {item.originalPrice && item.originalPrice > item.price && (
                <span className="text-body-sm line-through text-redesign-light-on-variant dark:text-redesign-dark-on-variant tabular-nums">
                  ₹{item.originalPrice}
                </span>
              )}
            </div>
            {!item.inStock ? (
              <span className="px-gutter-sm py-1 rounded-full bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high text-redesign-light-on-variant dark:text-redesign-dark-on-variant font-label text-label-sm">
                Sold Out
              </span>
            ) : qty > 0 ? (
              <div className="inline-flex items-center gap-2 px-2 py-0.5 rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright font-label text-label-sm">
                <button type="button" aria-label={`Decrease quantity of ${item.name}`} onClick={() => updateQuantity(item.id, -1)} className="w-5 h-5 inline-flex items-center justify-center rounded-full hover:bg-black/15">
                  -
                </button>
                <span className="tabular-nums min-w-[14px] text-center">{qty}</span>
                <button type="button" aria-label={`Increase quantity of ${item.name}`} onClick={() => updateQuantity(item.id, 1)} className="w-5 h-5 inline-flex items-center justify-center rounded-full hover:bg-black/15">
                  +
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright font-label text-label-sm transition-transform duration-tap-feedback ease-tap-feedback active:scale-95"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">add</span>
                <span>Add</span>
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`h-full ${
        compact ? 'p-gutter-sm' : 'p-gutter-sm sm:p-gutter-md'
      } rounded-xl bg-redesign-light-surface dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col justify-between gap-gutter-xs sm:gap-gutter-sm transition-colors duration-200`}
    >
      <div className="flex flex-col gap-gutter-xs">
        <div className="relative rounded-lg overflow-hidden bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high">
          <img
            src={item.image || '/assets/stitch/peri-peri-fries.jpg'}
            alt={item.name}
            loading="lazy"
            onError={(e) => {
              const target = e.currentTarget;
              if (!target.src.endsWith('/assets/stitch/peri-peri-fries.jpg')) {
                target.src = '/assets/stitch/peri-peri-fries.jpg';
              }
            }}
            className={`w-full ${compact ? 'h-28' : 'h-28 sm:h-40 lg:h-44'} object-cover`}
          />
          {computedBadge && (
            <span className={`absolute top-1.5 left-1.5 sm:top-2 sm:left-2 px-gutter-xs sm:px-gutter-sm py-0.5 rounded-full font-label text-[11px] leading-[14px] tabular-nums ${badgeClass}`}>
              {computedBadge}
            </span>
          )}
          <span
            title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
            className={`absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-4 h-4 rounded-sm bg-white/95 border flex items-center justify-center ${
              item.isVeg ? 'border-green-deep' : 'border-berry-brand'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${item.isVeg ? 'bg-green-deep' : 'bg-berry-brand'}`} />
          </span>
        </div>

        <span className="text-label-sm text-berry-brand dark:text-berry-soft truncate">
          {item.category}
        </span>
        <h3 className={`font-title ${compact ? 'text-title-sm' : 'text-title-sm sm:text-title-md'} text-redesign-light-on-surface dark:text-redesign-dark-on-surface line-clamp-1`}>
          {item.name}
        </h3>
        <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant line-clamp-1">
          {item.prepTime} · {item.station}
        </p>
      </div>

      <footer className="flex items-center justify-between pt-gutter-xs gap-1">
        <div className="flex items-baseline gap-1 min-w-0">
          <span className={`font-title ${compact ? 'text-title-sm' : 'text-title-md'} text-redesign-light-on-surface dark:text-redesign-dark-on-surface tabular-nums`}>
            ₹{item.price}
          </span>
          {item.originalPrice && item.originalPrice > item.price && (
            <span className="text-body-sm line-through text-redesign-light-on-variant dark:text-redesign-dark-on-variant tabular-nums">
              ₹{item.originalPrice}
            </span>
          )}
        </div>

        {!item.inStock ? (
          <span className="px-gutter-xs py-1 rounded-full bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high text-redesign-light-on-variant dark:text-redesign-dark-on-variant font-label text-[11px]">
            Sold Out
          </span>
        ) : qty > 0 ? (
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright font-label text-label-sm shrink-0">
            <button type="button" aria-label={`Decrease quantity of ${item.name}`} onClick={() => updateQuantity(item.id, -1)} className="w-5 h-5 inline-flex items-center justify-center rounded-full hover:bg-black/15">
              -
            </button>
            <span className="tabular-nums min-w-[12px] text-center">{qty}</span>
            <button type="button" aria-label={`Increase quantity of ${item.name}`} onClick={() => updateQuantity(item.id, 1)} className="w-5 h-5 inline-flex items-center justify-center rounded-full hover:bg-black/15">
              +
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex items-center gap-0.5 ${
              compact ? 'px-gutter-sm py-1' : 'px-gutter-md py-gutter-xs'
            } rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright font-label text-label-sm transition-transform duration-tap-feedback ease-tap-feedback active:scale-95 shrink-0`}
          >
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">add</span>
            <span>Add</span>
          </button>
        )}
      </footer>
    </article>
  );
};
