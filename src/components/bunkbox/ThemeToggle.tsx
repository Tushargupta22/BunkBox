import React from 'react';
import { useTheme } from '../../context/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ compact = false }) => {
  const { isDark, toggleTheme } = useTheme();
  const iconSize = compact ? 'w-6 h-6' : 'w-7 h-7';
  const symbolSize = compact ? 'text-[16px]' : 'text-title-sm';

  return (
    <button
      id="theme-toggle-btn"
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      className={`inline-flex items-center ${compact ? 'gap-0.5 p-0.5' : 'gap-gutter-xs p-gutter-xs'} rounded-full bg-redesign-light-surface-low dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border transition-colors duration-200 active:scale-95 shrink-0`}
    >
      <span
        className={`${iconSize} rounded-full inline-flex items-center justify-center transition-colors duration-200 ${
          !isDark
            ? 'bg-indigo-brand text-indigo-on-brand'
            : 'text-redesign-light-on-variant dark:text-redesign-dark-on-variant'
        }`}
        aria-hidden="true"
      >
        <span className={`material-symbols-outlined ${symbolSize}`}>light_mode</span>
      </span>
      <span
        className={`${iconSize} rounded-full inline-flex items-center justify-center transition-colors duration-200 ${
          isDark
            ? 'bg-indigo-bright text-indigo-on-bright'
            : 'text-redesign-light-on-variant dark:text-redesign-dark-on-variant'
        }`}
        aria-hidden="true"
      >
        <span className={`material-symbols-outlined ${symbolSize}`}>dark_mode</span>
      </span>
    </button>
  );
};
