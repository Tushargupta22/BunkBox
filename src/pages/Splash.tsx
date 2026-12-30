import React from 'react';
import { Link } from 'react-router-dom';
import { FoodDoodleBg } from '../components/bunkbox/FoodDoodleBg';
import { useTheme } from '../context/ThemeContext';

export const Splash: React.FC = () => {
  const { isDark } = useTheme();

  return (
    <main className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center bg-gradient-to-br from-[#F47B20] via-[#FFB938] to-[#FFC94F] dark:from-[#120F0C] dark:via-[#1B1610] dark:to-[#120F0C] text-[#222222] dark:text-[#F5F5F7] font-jakarta antialiased transition-colors duration-200 px-6 py-10">
      <FoodDoodleBg
        idPrefix="splash"
        strokeColor={isDark ? '#FFB938' : '#4A2100'}
        className={isDark ? 'opacity-[0.12]' : 'opacity-[0.14]'}
      />

      {/* Soft Radial Glow Behind Logo */}
      <div
        className="absolute w-72 h-72 sm:w-[420px] sm:h-[420px] rounded-full bg-[#FFFDF5]/25 dark:bg-[#F47B20]/15 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Centered Brand Identity (Matches Stitch Splash 1:1) */}
      <Link
        to="/"
        className="relative z-10 flex flex-col items-center text-center gap-5 sm:gap-6 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#222222] dark:focus-visible:ring-[#FFB938] rounded-3xl p-4"
      >
        <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-[28px] sm:rounded-[32px] bg-[#171923] p-2.5 sm:p-3 shadow-[0_20px_48px_-12px_rgba(34,34,34,0.35)] border-4 border-[#FFFDF5]/80 dark:border-[#38332B] flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
          <img
            src="/assets/stitch/bunkbox-logo.png"
            alt="BUNKBOX logo"
            className="w-full h-full object-contain rounded-[18px] sm:rounded-2xl"
          />
        </div>

        <div className="flex flex-col items-center gap-2 sm:gap-3">
          <h1 className="font-outfit font-extrabold text-[38px] sm:text-[52px] leading-none tracking-tight text-[#222222] dark:text-[#F5F5F7]">
            BUNKBOX
          </h1>
          <p className="font-jakarta font-semibold text-[15px] sm:text-[18px] leading-snug text-[#222222]/90 dark:text-[#A3A3A3] tracking-wide">
            Your Campus. Your Food. Your Way.
          </p>
        </div>
      </Link>
    </main>
  );
};
