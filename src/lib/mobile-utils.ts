import { useState, useEffect } from 'react';

/**
 * Mobile Utilities
 * 
 * This file contains mobile-specific utility functions, hooks, and constants
 * that can be used across the application for mobile optimization.
 */

// Utility hook to check if we're on mobile
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768); // Tailwind's md breakpoint
    };

    // Check on mount
    checkIsMobile();

    // Listen for resize events
    window.addEventListener('resize', checkIsMobile);

    // Cleanup
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  return isMobile;
}

// Static utility to check if we're on mobile (for SSR compatibility)
export function checkIsMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
}

// Mobile-specific CSS utilities
export const mobileUtils = {
  // Touch action utilities
  touchPanY: 'touch-pan-y',
  touchPanX: 'touch-pan-x',
  touchManipulation: 'touch-manipulation',
  
  // Mobile scrolling
  momentumScroll: {
    WebkitOverflowScrolling: 'touch' as const,
  },
  
  // Mobile safe areas
  safeAreaTop: 'pt-safe-area-inset-top',
  safeAreaBottom: 'pb-safe-area-inset-bottom',
  safeAreaLeft: 'pl-safe-area-inset-left',
  safeAreaRight: 'pr-safe-area-inset-right',
  
  // Mobile touch targets (44px minimum for accessibility)
  minTouchTarget: 'min-h-[44px] min-w-[44px]',
  
  // Mobile text sizes
  mobileText: {
    xs: 'text-xs sm:text-sm',
    sm: 'text-sm sm:text-base',
    base: 'text-base sm:text-lg',
    lg: 'text-lg sm:text-xl',
  },
  
  // Mobile spacing
  mobileSpacing: {
    xs: 'p-1 sm:p-2',
    sm: 'p-2 sm:p-3',
    md: 'p-3 sm:p-4',
    lg: 'p-4 sm:p-6',
  },
  
  // Mobile gaps
  mobileGaps: {
    xs: 'gap-1 sm:gap-2',
    sm: 'gap-2 sm:gap-3',
    md: 'gap-3 sm:gap-4',
    lg: 'gap-4 sm:gap-6',
  },
  
  // Mobile margins
  mobileMargins: {
    xs: 'm-1 sm:m-2',
    sm: 'm-2 sm:m-3',
    md: 'm-3 sm:m-4',
    lg: 'm-4 sm:m-6',
  },
  
  // Mobile column widths (common patterns)
  mobileColumns: {
    narrow: 'w-[260px] sm:w-72 md:w-64',
    standard: 'w-[280px] sm:w-80 md:w-72 lg:w-64',
    wide: 'w-[300px] sm:w-96 md:w-80 lg:w-72',
  },
  
  // Mobile container padding
  mobileContainers: {
    tight: 'px-1 sm:px-2 md:px-3',
    standard: 'px-1 sm:px-3 md:px-4',
    loose: 'px-2 sm:px-4 md:px-6',
  },
};

// Mobile breakpoints (matches Tailwind defaults)
export const mobileBreakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

// Mobile device detection utilities
export const mobileDevice = {
  // Check if device supports touch
  isTouch: (): boolean => {
    if (typeof window === 'undefined') return false;
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  },
  
  // Check if device is iOS
  isIOS: (): boolean => {
    if (typeof window === 'undefined') return false;
    return /iPad|iPhone|iPod/.test(navigator.userAgent);
  },
  
  // Check if device is Android
  isAndroid: (): boolean => {
    if (typeof window === 'undefined') return false;
    return /Android/.test(navigator.userAgent);
  },
  
  // Get device pixel ratio
  getPixelRatio: (): number => {
    if (typeof window === 'undefined') return 1;
    return window.devicePixelRatio || 1;
  },
  
  // Check if device is in landscape mode
  isLandscape: (): boolean => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth > window.innerHeight;
  },
};

// Mobile accessibility helpers
export const mobileA11y = {
  // Minimum touch target size (WCAG AAA compliance)
  minTouchSize: 44, // pixels
  
  // Recommended spacing between touch targets
  minTouchSpacing: 8, // pixels
  
  // Focus management for mobile
  focusClasses: 'focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
  
  // Screen reader friendly classes
  srOnly: 'sr-only',
  
  // Skip link classes (for keyboard navigation)
  skipLink: 'absolute left-[-10000px] top-auto w-[1px] h-[1px] overflow-hidden focus:left-[6px] focus:top-[7px] focus:w-auto focus:h-auto focus:overflow-visible',
};

// Mobile performance utilities
export const mobilePerf = {
  // Lazy loading classes
  lazyLoad: 'loading-lazy',
  
  // Will-change optimization for animations
  willChangeTransform: 'will-change-transform',
  willChangeScroll: 'will-change-scroll',
  
  // GPU acceleration
  gpuAcceleration: 'transform-gpu',
  
  // Reduce motion for accessibility
  reduceMotion: 'motion-reduce:transform-none motion-reduce:transition-none',
};

// Common mobile layout patterns
export const mobileLayouts = {
  // Stack layout for mobile, grid for desktop
  responsiveStack: 'flex flex-col md:grid',
  
  // Full width on mobile, constrained on desktop
  responsiveWidth: 'w-full md:max-w-md lg:max-w-lg xl:max-w-xl',
  
  // Center content on larger screens
  centerOnDesktop: 'mx-auto md:mx-auto',
  
  // Hide on mobile, show on desktop
  hideOnMobile: 'hidden md:block',
  
  // Show on mobile, hide on desktop
  showOnMobile: 'block md:hidden',
  
  // Mobile drawer/sidebar patterns
  mobileDrawer: 'fixed inset-0 z-50 md:relative md:inset-auto md:z-auto',
  
  // Mobile overlay
  mobileOverlay: 'fixed inset-0 bg-black/50 z-40 md:hidden',
};