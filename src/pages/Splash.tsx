import React from 'react';
import { Link } from 'react-router-dom';
import { FoodDoodleBg } from '../components/bunkbox/FoodDoodleBg';
import { ThemeToggle } from '../components/bunkbox/ThemeToggle';
import { useTheme } from '../context/ThemeContext';

export const Splash: React.FC = () => {
  const { isDark } = useTheme();

  return (
    <main className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center bg-gradient-to-br from-[#F47B20] via-[#FFB938] to-[#FFC94F] dark:from-[#120F0C] dark:via-[#1B1610] dark:to-[#120F0C] text-[#222222] dark:text-[#F5F5F7] font-jakarta antialiased transition-colors duration-200 px-6">
      <FoodDoodleBg
        idPrefix="splash"
        strokeColor={isDark ? '#FFB938' : '#4A2100'}
        className={isDark ? 'opacity-[0.12]' : 'opacity-[0.14]'}
      />

      {/* Top-right Theme Toggle */}
      <div className="absolute top-5 right-5 z-20">
        <ThemeToggle compact />
      </div>

      {/* Soft Radial Glow Behind Logo */}
      <div
        className="absolute w-[360px] h-[360px] sm:w-[420px] sm:h-[420px] rounded-full bg-[#FFFDF5]/25 dark:bg-[#F47B20]/15 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Centered Brand Identity */}
      <Link
        to="/"
        className="relative z-10 flex flex-col items-center text-center gap-6 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#222222] dark:focus-visible:ring-[#FFB938] rounded-3xl p-4"
      >
        <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-[32px] bg-[#171923] p-3 shadow-[0_24px_60px_-12px_rgba(34,34,34,0.35)] border-4 border-[#FFFDF5]/80 dark:border-[#38332B] flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
          <img
            src="/assets/stitch/bunkbox-logo.png"
            alt="BUNKBOX logo"
            className="w-full h-full object-contain rounded-2xl"
          />
        </div>

        <div className="flex flex-col items-center gap-3">
          <h1 className="font-outfit font-extrabold text-[42px] sm:text-[52px] leading-none tracking-tight text-[#222222] dark:text-[#F5F5F7]">
            BUNKBOX
          </h1>
          <p className="font-jakarta font-semibold text-[16px] sm:text-[18px] leading-snug text-[#222222]/90 dark:text-[#A3A3A3] tracking-wide">
            Your Campus. Your Food. Your Way.
          </p>
        </div>
      </Link>

      {/* Bottom Action & Campus Pill */}
      <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="px-6 py-2.5 rounded-full bg-[#222222] dark:bg-[#FFB938] text-[#FFFFFF] dark:text-[#222222] font-outfit font-bold text-[14px] shadow-md active:scale-95 transition-transform"
        >
          Explore Campus
        </Link>
        <Link
          to="/login"
          className="px-6 py-2.5 rounded-full bg-[#FFFDF5]/90 dark:bg-[#24211D] text-[#222222] dark:text-[#F5F5F7] border border-[#222222]/15 dark:border-[#38332B] font-outfit font-bold text-[14px] active:scale-95 transition-transform"
        >
          Login
        </Link>
      </div>

      <span className="absolute bottom-6 z-10 px-4 py-1.5 rounded-full bg-[#FFFDF5]/80 dark:bg-[#1B1916] border border-[#222222]/10 dark:border-[#38332B] text-[12px] font-semibold text-[#222222]/85 dark:text-[#A3A3A3]">
        BunkBox Campus Quick-Commerce
      </span>
    </main>
  );
};
