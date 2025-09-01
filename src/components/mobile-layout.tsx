import { type ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/**
 * Mobile Layout Components
 * 
 * This file contains mobile-optimized layout components that can be used
 * to wrap existing components for better mobile experience.
 */

// Mobile Container - provides proper spacing and touch optimization
export function MobileContainer({
  className,
  children,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        // Mobile-first padding and spacing
        'px-1 sm:px-3 md:px-4',
        // Touch optimization
        'touch-manipulation',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// Mobile Board Layout - optimized for kanban board on mobile
export function MobileBoardLayout({
  className,
  children,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        // Mobile-optimized flex layout
        'flex h-full flex-grow items-start overflow-x-auto',
        // Mobile gaps and spacing
        'gap-x-2 sm:gap-x-3 md:gap-x-4',
        // Hide scrollbar on mobile, show on desktop
        'scrollbar-none md:scrollbar-thin scrollbar-track-transparent scrollbar-thumb-border',
        // Smooth scrolling with momentum
        'scroll-smooth',
        className
      )}
      style={{
        // Enable momentum scrolling on iOS
        WebkitOverflowScrolling: 'touch',
      }}
      {...props}
    >
      {children}
    </div>
  );
}

// Mobile Column Layout - optimized column widths for mobile
export function MobileColumnLayout({
  className,
  children,
  ...props
}: ComponentProps<'section'>) {
  return (
    <section
      className={cn(
        // Mobile-first column widths
        'w-[280px] sm:w-80 md:w-72 lg:w-64',
        'flex-shrink-0 rounded-lg border flex flex-col border-border bg-sidebar',
        // Mobile-optimized padding
        'py-1 sm:py-2',
        'max-h-full',
        className
      )}
      {...props}
    >
      {children}
    </section>
  );
}

// Mobile Column Header - better spacing for mobile
export function MobileColumnHeader({
  className,
  children,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex items-center justify-between',
        // Mobile-optimized padding
        'px-1 sm:px-2 py-2 sm:py-1',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// Mobile Column List - optimized scrolling for mobile
export function MobileColumnList({
  className,
  children,
  ...props
}: ComponentProps<'ul'>) {
  return (
    <ul
      className={cn(
        'min-h-0.5 flex-grow overflow-y-auto',
        // Mobile scrolling optimization
        'scroll-smooth scrollbar-none touch-pan-y',
        className
      )}
      style={{
        WebkitOverflowScrolling: 'touch',
      }}
      {...props}
    >
      {children}
    </ul>
  );
}

// Mobile List Item - better touch targets
export function MobileListItem({
  className,
  children,
  ...props
}: ComponentProps<'li'>) {
  return (
    <li
      className={cn(
        // Mobile-optimized spacing
        'px-1 sm:px-2 py-2 sm:py-1',
        // Touch-friendly margins
        '-mb-[2px] border-b-2 border-t-2 border-b-transparent border-t-transparent last:mb-0',
        className
      )}
      {...props}
    >
      {children}
    </li>
  );
}

// Mobile Card - optimized for touch interaction
export function MobileCard({
  className,
  children,
  ...props
}: ComponentProps<'button'>) {
  return (
    <button
      className={cn(
        // Base card styles
        'rounded-lg border border-border bg-background text-start text-foreground shadow-sm',
        // Mobile-optimized padding and spacing
        'p-2 sm:p-3',
        // Touch optimization
        'w-full cursor-grab touch-manipulation flex flex-col gap-1',
        // Mobile touch target (minimum 44px height for accessibility)
        'min-h-[44px] sm:min-h-[40px]',
        // Focus and interaction states
        'focus-visible:ring-ring focus-visible:ring-1 focus-visible:outline-none',
        'group relative',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

// Mobile Button - larger touch targets
export function MobileButton({
  className,
  children,
  variant = 'outline',
  size = 'sm',
  ...props
}: ComponentProps<'button'> & {
  variant?: 'outline' | 'default' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}) {
  const baseStyles = 'font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2';
  
  const variantStyles = {
    outline: 'border border-border bg-background hover:bg-accent hover:text-accent-foreground',
    default: 'bg-primary text-primary-foreground hover:bg-primary/90',
    ghost: 'hover:bg-accent hover:text-accent-foreground',
  };

  const sizeStyles = {
    sm: 'text-sm px-3 py-2',
    md: 'text-base px-4 py-2',
    lg: 'text-lg px-6 py-3',
  };

  return (
    <button
      className={cn(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        // Mobile touch target optimization
        'min-h-[44px] sm:min-h-[36px]',
        'w-full justify-start',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

// Mobile Column Footer - consistent spacing
export function MobileColumnFooter({
  className,
  children,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex items-center justify-between',
        // Mobile-optimized padding
        'px-1 sm:px-2 pt-2 sm:pt-1',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// Mobile Header Layout - responsive header for mobile
export function MobileHeaderLayout({
  className,
  children,
  ...props
}: ComponentProps<'header'>) {
  return (
    <header
      className={cn(
        // Mobile header layout
        'flex items-center justify-between',
        // Mobile-optimized padding
        'px-2 sm:px-4 py-2 sm:py-3',
        // Background and borders
        'bg-background border-b border-border',
        // Responsive text sizing
        'text-sm sm:text-base',
        className
      )}
      {...props}
    >
      {children}
    </header>
  );
}

// Mobile Loading Layout - optimized loading states for mobile
export function MobileLoadingLayout({
  className,
  children,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'min-h-screen bg-background',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// Mobile Page Layout - full page wrapper for mobile optimization
export function MobilePageLayout({
  className,
  children,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'min-h-screen bg-background',
        // Mobile-safe area handling
        'pb-safe-area-inset-bottom',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}