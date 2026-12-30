import React from 'react';
import { Link } from 'react-router-dom';

export interface MealPassCardProps {
  planName: string;
  price?: number;
  validTill: string;
  usedCount: number;
  totalLimit: number;
  savingsLabel?: string;
  showQrAction?: boolean;
  onShowQr?: () => void;
  onPrimaryAction?: () => void;
  primaryActionLabel?: string;
  variant?: 'banner' | 'card';
}

export const MealPassCard: React.FC<MealPassCardProps> = ({
  planName,
  price,
  validTill,
  usedCount,
  totalLimit,
  savingsLabel = 'Save more daily',
  showQrAction = false,
  onShowQr,
  onPrimaryAction,
  primaryActionLabel = 'Order Now',
  variant = 'banner',
}) => {
  const safeLimit = Math.max(1, totalLimit);
  const clampedUsed = Math.min(safeLimit, Math.max(0, usedCount));
  const left = Math.max(0, safeLimit - clampedUsed);
  const pct = Math.round((left / safeLimit) * 100);

  const isBanner = variant === 'banner';

  return (
    <article
      className={`relative overflow-hidden ${
        isBanner ? 'p-gutter-md lg:p-gutter-lg' : 'p-gutter-md lg:p-gutter-lg h-full justify-between'
      } rounded-xl bg-gradient-to-br from-[#514DCF] via-[#D946A8] to-[#F65E42] lg:from-[#4843C4] lg:via-[#A33086] lg:to-[#C93E28] text-[#FFFFFF] border border-[#FFFFFF]/30 shadow-lg flex flex-col ${
        isBanner ? 'lg:flex-row lg:items-center justify-between gap-gutter-md lg:gap-gutter-lg' : 'gap-gutter-md'
      } transition-colors duration-200`}
    >
      {/* Vibrant Specular Glows */}
      <div
        className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-[#FF7A59]/30 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-14 -left-14 w-44 h-44 rounded-full bg-[#635BFF]/30 blur-2xl"
        aria-hidden="true"
      />

      {/* Plan Identity */}
      <div className="relative z-10 flex items-start gap-gutter-sm lg:gap-gutter-md min-w-0">
        <span className="w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-[#1A103D]/30 backdrop-blur-sm border border-[#FFFFFF]/35 text-[#FFFFFF] inline-flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-title-md lg:text-headline-md" aria-hidden="true">
            verified
          </span>
        </span>
        <div className="flex flex-col gap-0.5 lg:gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <span className="px-gutter-sm py-0.5 rounded-full bg-[#FFFFFF] text-[#514DCF] font-label text-label-sm shadow-sm">
              ACTIVE MEAL PASS
            </span>
            <span className="text-[#FFFFFF] font-label text-label-sm">{savingsLabel}</span>
          </div>
          <h2 className="font-headline text-title-md lg:text-headline-md text-[#FFFFFF] truncate">
            {planName}
            {price !== undefined ? ` · ₹${price}` : ''}
          </h2>
          <p className="text-body-sm text-[#FFF5F7]">
            Valid till {validTill} · Priority pickup &amp; discounts
          </p>
        </div>
      </div>

      {/* Progress Indicator */}
      <div
        className={`relative z-10 ${
          isBanner ? 'flex-1 max-w-md' : 'w-full'
        } flex flex-col gap-gutter-xs p-gutter-sm lg:p-gutter-md rounded-lg bg-[#1A103D]/25 backdrop-blur-sm border border-[#FFFFFF]/25`}
      >
        <div className="flex items-center justify-between text-body-sm">
          <span className="font-label text-label-sm text-[#FFFFFF] tabular-nums">
            {left} {left === 1 ? 'use' : 'uses'} left
          </span>
          <span className="font-mono text-mono-sm text-[#FFFFFF] tabular-nums">{pct}%</span>
        </div>
        <div className="w-full h-2 lg:h-2.5 rounded-full bg-[#FFFFFF]/25 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FF9CEE] via-[#FFD6A5] to-[#FFFFFF] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-body-sm">
          <span className="text-[#FFF5F7] tabular-nums">
            {clampedUsed} of {safeLimit} redeemed
          </span>
          <span className="text-[#FFF5F7]">Auto-applies at checkout</span>
        </div>
      </div>

      {/* Actions */}
      <div
        className={`relative z-10 ${
          isBanner ? 'grid grid-cols-2 lg:flex lg:items-center' : 'grid grid-cols-2'
        } gap-gutter-sm shrink-0`}
      >
        {showQrAction ? (
          <button
            type="button"
            onClick={onShowQr}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-[#1A103D]/35 hover:bg-[#1A103D]/50 text-[#FFFFFF] border border-[#FFFFFF]/35 backdrop-blur-sm font-label text-label-sm active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              qr_code_2
            </span>
            <span>Pass ID</span>
          </button>
        ) : (
          <Link
            to="/rewards-plus"
            className="inline-flex items-center justify-center px-gutter-md lg:px-gutter-lg py-gutter-xs lg:py-gutter-sm rounded-full bg-[#FFFFFF]/15 hover:bg-[#FFFFFF]/25 text-[#FFFFFF] border border-[#FFFFFF]/30 backdrop-blur-sm font-label text-label-sm transition-transform duration-tap-feedback ease-tap-feedback active:scale-95"
          >
            View Details
          </Link>
        )}

        {onPrimaryAction ? (
          <button
            type="button"
            onClick={onPrimaryAction}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md lg:px-gutter-lg py-gutter-xs lg:py-gutter-sm rounded-full bg-[#FFFFFF] text-[#514DCF] shadow-sm font-label text-label-sm transition-transform duration-tap-feedback ease-tap-feedback active:scale-95"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              restaurant
            </span>
            <span>{primaryActionLabel}</span>
          </button>
        ) : (
          <Link
            to="/menu"
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md lg:px-gutter-lg py-gutter-xs lg:py-gutter-sm rounded-full bg-[#FFFFFF] text-[#514DCF] shadow-sm font-label text-label-sm transition-transform duration-tap-feedback ease-tap-feedback active:scale-95"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              restaurant
            </span>
            <span>{primaryActionLabel}</span>
          </Link>
        )}
      </div>
    </article>
  );
};
