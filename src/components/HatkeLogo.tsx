'use client';

import React from 'react';

interface HatkeLogoProps {
  variant?: 'full' | 'wordmark' | 'icon';
  theme?: 'light' | 'dark' | 'mango';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Official Hatke Brand Logo Component
 * Uses the exact user-provided brand logo assets in /public/branding/
 */
export default function HatkeLogo({
  variant = 'full',
  theme = 'light',
  size = 'md',
  className = '',
}: HatkeLogoProps) {
  const iconSizes = {
    sm: 'h-8 w-auto',
    md: 'h-9 sm:h-10 w-auto',
    lg: 'h-12 w-auto',
  };

  const wordmarkSizes = {
    sm: 'h-6 w-auto',
    md: 'h-7 sm:h-8 w-auto',
    lg: 'h-10 sm:h-11 w-auto',
  };

  const fullLogoSizes = {
    sm: 'h-7 w-auto',
    md: 'h-8 sm:h-9 w-auto',
    lg: 'h-10 sm:h-12 w-auto',
  };

  if (variant === 'icon') {
    return (
      <div className={`inline-flex items-center shrink-0 ${className}`}>
        <img
          src="/branding/hatke-k-icon.png"
          alt="Hatke"
          className={`${iconSizes[size]} object-contain transition-transform duration-200 group-hover:scale-105`}
        />
      </div>
    );
  }

  if (variant === 'wordmark') {
    return (
      <div
        className={`inline-flex items-center shrink-0 ${
          theme === 'dark' ? 'bg-[#F6F2E9] px-3 py-1.5 rounded-2xl' : ''
        } ${className}`}
      >
        <img
          src="/branding/hatke-wordmark.png"
          alt="Hatke"
          className={`${wordmarkSizes[size]} object-contain`}
        />
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center shrink-0 ${
        theme === 'dark' ? 'bg-[#F6F2E9] px-4 py-2 rounded-2xl shadow-xs' : ''
      } ${className}`}
    >
      <img
        src="/branding/hatke-full-logo.png"
        alt="Hatke"
        className={`${fullLogoSizes[size]} object-contain`}
      />
    </div>
  );
}
