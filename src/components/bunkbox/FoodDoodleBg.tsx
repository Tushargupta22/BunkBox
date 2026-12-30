import React from 'react';

interface FoodDoodleBgProps {
  idPrefix?: string;
  strokeColor?: string;
  className?: string;
}

export const FoodDoodleBg: React.FC<FoodDoodleBgProps> = ({
  idPrefix = 'bunkbox',
  strokeColor = '#4A2100',
  className = 'opacity-[0.14]',
}) => {
  const patternId = `${idPrefix}-food-doodles`;
  return (
    <svg
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <pattern id={patternId} width="160" height="160" patternUnits="userSpaceOnUse">
          {/* Burger */}
          <g
            transform="translate(18,20)"
            fill="none"
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 12 C4 6, 24 6, 24 12 Z" />
            <line x1="2" y1="16" x2="26" y2="16" />
            <path d="M4 20 H24 C24 23, 21 25, 14 25 C7 25, 4 23, 4 20 Z" />
          </g>
          {/* Pizza Slice */}
          <g
            transform="translate(96,18) rotate(12)"
            fill="none"
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 2 L24 24 C17 27, 7 27, 0 24 Z" />
            <circle cx="12" cy="14" r="2" />
            <circle cx="9" cy="20" r="1.5" />
          </g>
          {/* Fries */}
          <g
            transform="translate(24,94) rotate(-10)"
            fill="none"
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 12 L7 26 H19 L22 12 Z" />
            <line x1="8" y1="12" x2="7" y2="4" />
            <line x1="13" y1="12" x2="13" y2="2" />
            <line x1="18" y1="12" x2="19" y2="5" />
          </g>
          {/* Drink Cup */}
          <g
            transform="translate(102,94) rotate(8)"
            fill="none"
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 8 H20 L18 26 H6 Z" />
            <line x1="2" y1="8" x2="22" y2="8" />
            <path d="M12 8 L15 2 L19 2" />
          </g>
          {/* Sandwich */}
          <g
            transform="translate(62,58)"
            fill="none"
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="2,18 14,4 26,18" />
            <line x1="4" y1="14" x2="24" y2="14" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
};
