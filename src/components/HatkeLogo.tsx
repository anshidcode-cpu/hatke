'use client';

import React from 'react';

interface HatkeLogoProps {
  variant?: 'full' | 'wordmark' | 'icon';
  theme?: 'light' | 'dark' | 'mango';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Official Hatke Brand Logo Component (Brand Guidelines Ed02)
 * - Wordmark: Rounded Bricolage Grotesque "Hatke" with -9° tilted "k"
 * - Icon: Mango (#F4A62A) rounded square with Vazhayila (#1F5C3A) -9° tilted "k" cart/mark
 */
export default function HatkeLogo({
  variant = 'full',
  theme = 'light',
  size = 'md',
  className = '',
}: HatkeLogoProps) {
  const iconSizes = {
    sm: 'w-8 h-8 rounded-xl text-lg',
    md: 'w-10 h-10 sm:w-11 sm:h-11 rounded-2xl text-2xl',
    lg: 'w-12 h-12 rounded-2xl text-3xl',
  };

  const wordmarkSizes = {
    sm: 'text-xl sm:text-2xl',
    md: 'text-2xl sm:text-3xl',
    lg: 'text-4xl sm:text-5xl',
  };

  const wordmarkTextColor =
    theme === 'dark'
      ? 'text-[#F6F2E9]'
      : theme === 'mango'
      ? 'text-[#1F5C3A]'
      : 'text-[#1A1410]';

  const kAccentColor =
    theme === 'dark'
      ? 'text-[#F4A62A]'
      : 'text-[#1F5C3A]';

  const IconMark = (
    <div
      className={`${iconSizes[size]} bg-[#F4A62A] flex items-center justify-center shrink-0 shadow-xs transition-transform duration-200 group-hover:scale-105`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 36 36"
        className="w-[68%] h-[68%]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g transform="rotate(-9 18 18)">
          {/* Cart handle */}
          <path
            d="M4.5 7.5H9.5"
            stroke="#1A1410"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Tilted k body */}
          <path
            d="M9.8 6.8V26.2M9.8 18.2L21.5 10.5M14.8 15.2L23.2 26.2"
            stroke="#1F5C3A"
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cart wheels */}
          <circle cx="12.5" cy="31" r="2.2" stroke="#1A1410" strokeWidth="1.9" fill="#F6F2E9" />
          <circle cx="22.5" cy="31" r="2.2" stroke="#1A1410" strokeWidth="1.9" fill="#F6F2E9" />
        </g>
      </svg>
    </div>
  );

  if (variant === 'icon') {
    return <div className={`inline-flex items-center ${className}`}>{IconMark}</div>;
  }

  const Wordmark = (
    <span
      className={`${wordmarkSizes[size]} font-black tracking-tight font-['Bricolage_Grotesque'] leading-none inline-flex items-baseline select-none ${wordmarkTextColor}`}
    >
      Hat
      <span className={`inline-block hatke-k-tilt mx-[0.5px] ${kAccentColor}`}>
        k
      </span>
      e
    </span>
  );

  if (variant === 'wordmark') {
    return <div className={`inline-flex items-center ${className}`}>{Wordmark}</div>;
  }

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {IconMark}
      {Wordmark}
    </div>
  );
}
