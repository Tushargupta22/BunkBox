import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const SUGGESTIONS = [
  'Search pizza...',
  'Search stationery...',
  'Search printing...',
  'Search thali...',
  'Search cold coffee...',
];

interface CampusSearchBarProps {
  value?: string;
  onChange?: (val: string) => void;
  onSubmit?: (val: string) => void;
  compact?: boolean;
  className?: string;
}

export const CampusSearchBar: React.FC<CampusSearchBarProps> = ({
  value,
  onChange,
  onSubmit,
  compact = false,
  className = '',
}) => {
  const navigate = useNavigate();
  const [internalValue, setInternalValue] = useState('');
  const [focused, setFocused] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  const controlled = value !== undefined;
  const currentValue = controlled ? value : internalValue;

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!focused) {
        setPlaceholderIdx((i) => (i + 1) % SUGGESTIONS.length);
      }
    }, 2800);
    return () => window.clearInterval(id);
  }, [focused]);

  const handleChange = (next: string) => {
    if (onChange) onChange(next);
    else setInternalValue(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = currentValue.trim();
    if (onSubmit) {
      onSubmit(trimmed);
    } else if (trimmed) {
      navigate(`/menu?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/menu');
    }
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={`flex items-center gap-gutter-sm px-gutter-md ${
        compact ? 'py-1.5' : 'py-gutter-xs'
      } rounded-full bg-redesign-light-surface-low dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border focus-within:border-indigo-brand dark:focus-within:border-indigo-bright transition-colors duration-200 ${className}`}
    >
      <span
        className={`material-symbols-outlined ${
          compact ? 'text-title-md' : 'text-headline-md'
        } text-redesign-light-on-variant dark:text-redesign-dark-on-variant shrink-0`}
        aria-hidden="true"
      >
        search
      </span>
      <input
        type="search"
        value={currentValue}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        aria-label="Search campus food, stationery, and printing"
        placeholder={SUGGESTIONS[placeholderIdx]}
        className={`w-full bg-transparent border-none p-0 ${
          compact ? 'text-body-sm' : 'text-body-md'
        } text-redesign-light-on-surface dark:text-redesign-dark-on-surface placeholder:text-redesign-light-on-variant dark:placeholder:text-redesign-dark-on-variant focus:outline-none focus:ring-0`}
      />
      <button
        type="submit"
        aria-label="Submit search"
        className={`${
          compact ? 'w-7 h-7' : 'w-8 h-8'
        } rounded-full bg-[#F97316] text-[#1D1D1F] hover:bg-[#EA580C] inline-flex items-center justify-center shrink-0 transition-transform duration-tap-feedback ease-tap-feedback active:scale-95`}
      >
        <span className={`material-symbols-outlined ${compact ? 'text-title-sm' : 'text-title-md'}`} aria-hidden="true">
          arrow_forward
        </span>
      </button>
    </form>
  );
};
