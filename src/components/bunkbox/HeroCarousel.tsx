import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  scheduleLabel?: string;
  price?: number;
  originalPrice?: number;
  ctaText: string;
  ctaTo?: string;
  onCtaClick?: () => void;
  image: string;
}

interface HeroCarouselProps {
  slides: HeroSlide[];
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({ slides }) => {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number>(0);

  useEffect(() => {
    if (current >= slides.length) setCurrent(0);
  }, [slides.length, current]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  if (slides.length === 0) {
    return (
      <article className="p-gutter-lg lg:p-gutter-xl rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col items-center justify-center text-center gap-gutter-sm min-h-56 lg:min-h-80">
        <span className="material-symbols-outlined text-headline-lg lg:text-display-lg text-indigo-brand dark:text-indigo-bright" aria-hidden="true">
          local_offer
        </span>
        <h2 className="font-headline text-title-md lg:text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
          Fresh Campus Deals Coming Soon
        </h2>
        <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant max-w-md">
          Check out Today&apos;s Hot Deals below or grab a Meal Pass for daily campus savings.
        </p>
      </article>
    );
  }

  const goTo = (index: number) => {
    setCurrent((index + slides.length) % slides.length);
  };

  return (
    <div
      id="unified-hero-carousel"
      className="relative rounded-xl overflow-hidden bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card text-redesign-light-on-surface dark:text-redesign-dark-on-surface border border-redesign-light-border dark:border-redesign-dark-border group"
      role="region"
      aria-roledescription="carousel"
      aria-label="Campus promotional hero deals"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        setPaused(true);
        touchStartX.current = e.changedTouches[0].clientX;
      }}
      onTouchEnd={(e) => {
        const diff = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(diff) > 40) {
          goTo(diff < 0 ? current + 1 : current - 1);
        }
        setPaused(false);
      }}
    >
      <div className="overflow-hidden relative">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {slides.map((slide) => (
            <article
              key={slide.id}
              className="w-full min-w-full shrink-0 relative min-h-64 sm:min-h-72 lg:min-h-[320px] overflow-hidden"
            >
              <img
                src={slide.image}
                alt={slide.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/10 to-transparent" aria-hidden="true" />
              <div className="relative z-10 min-h-64 sm:min-h-72 lg:min-h-[320px] p-gutter-md sm:p-gutter-lg sm:px-14 flex flex-col justify-between gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="px-gutter-sm py-0.5 rounded-full bg-berry-brand text-berry-on-brand font-label text-label-sm tabular-nums shadow-sm">
                    {slide.badge}
                  </span>
                  {slide.scheduleLabel && (
                    <span className="px-gutter-sm py-0.5 rounded-full bg-redesign-light-surface dark:bg-redesign-dark-surface text-mint-on-soft dark:text-mint-soft border border-redesign-light-border dark:border-redesign-dark-border font-mono text-mono-sm tabular-nums">
                      {slide.scheduleLabel}
                    </span>
                  )}
                </div>

                <div className="max-w-md p-gutter-md sm:p-gutter-lg rounded-xl bg-redesign-light-surface/95 dark:bg-redesign-dark-surface/95 backdrop-blur-sm border border-redesign-light-border dark:border-redesign-dark-border shadow-lg flex flex-col gap-gutter-xs">
                  <h1 className="font-headline text-headline-md sm:text-headline-lg text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                    {slide.title}
                  </h1>
                  <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant line-clamp-2">
                    {slide.subtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                    {slide.onCtaClick ? (
                      <button
                        type="button"
                        onClick={slide.onCtaClick}
                        className="inline-flex items-center gap-gutter-xs px-gutter-lg py-1.5 rounded-full bg-indigo-bright text-indigo-on-bright font-label text-label-sm transition-transform duration-tap-feedback ease-tap-feedback active:scale-95"
                      >
                        <span>{slide.ctaText}</span>
                        <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                          arrow_forward
                        </span>
                      </button>
                    ) : (
                      <Link
                        to={slide.ctaTo || '/menu'}
                        className="inline-flex items-center gap-gutter-xs px-gutter-lg py-1.5 rounded-full bg-indigo-bright text-indigo-on-bright font-label text-label-sm transition-transform duration-tap-feedback ease-tap-feedback active:scale-95"
                      >
                        <span>{slide.ctaText}</span>
                        <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                          arrow_forward
                        </span>
                      </Link>
                    )}

                    {slide.price !== undefined && slide.price > 0 && (
                      <div className="flex items-baseline gap-gutter-xs">
                        <span className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface tabular-nums">
                          ₹{slide.price}
                        </span>
                        {slide.originalPrice && slide.originalPrice > slide.price && (
                          <span className="text-body-sm line-through text-redesign-light-on-variant dark:text-redesign-dark-on-variant tabular-nums">
                            ₹{slide.originalPrice}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              aria-label="Previous promotional deal"
              className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-redesign-light-surface/90 dark:bg-redesign-dark-surface/90 text-redesign-light-on-surface dark:text-redesign-dark-on-surface border border-redesign-light-border dark:border-redesign-dark-border absolute left-4 top-1/2 -translate-y-1/2 z-20 opacity-90 hover:opacity-100 transition-opacity active:scale-95"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                chevron_left
              </span>
            </button>
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              aria-label="Next promotional deal"
              className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-redesign-light-surface/90 dark:bg-redesign-dark-surface/90 text-redesign-light-on-surface dark:text-redesign-dark-on-surface border border-redesign-light-border dark:border-redesign-dark-border absolute right-4 top-1/2 -translate-y-1/2 z-20 opacity-90 hover:opacity-100 transition-opacity active:scale-95"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </>
        )}
      </div>

      {/* Bottom Indicator Bar */}
      <div className="px-gutter-md lg:px-gutter-xl py-gutter-xs lg:py-gutter-sm bg-redesign-light-surface dark:bg-redesign-dark-surface border-t border-redesign-light-border dark:border-redesign-dark-border flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-2" role="tablist" aria-label="Choose a promotional deal">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === current}
              aria-label={`Slide ${i + 1}: ${s.title}`}
              onClick={() => goTo(i)}
              className={
                i === current
                  ? 'h-2 w-6 rounded-full bg-indigo-bright transition-all duration-200'
                  : 'h-2 w-2 rounded-full bg-redesign-light-border dark:bg-redesign-dark-surface-high transition-all duration-200'
              }
            />
          ))}
        </div>
        <span className="font-mono text-mono-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant tabular-nums">
          {current + 1} / {slides.length}
        </span>
      </div>
    </div>
  );
};
