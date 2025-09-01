# Mobile Layout System

This mobile layout system provides a set of pre-built components and utilities specifically designed for creating mobile-first, responsive interfaces in React applications.

## Files Overview

- `src/components/mobile-layout.tsx` - Core mobile layout components
- `src/lib/mobile-utils.ts` - Mobile utilities, hooks, and constants
- `src/components/mobile-layout-examples.tsx` - Usage examples and patterns

## Core Components

### Layout Components

#### `MobilePageLayout`
Full page wrapper with mobile optimizations and safe area handling.

```tsx
<MobilePageLayout>
  {/* Your app content */}
</MobilePageLayout>
```

#### `MobileContainer`
Provides proper spacing and touch optimization for content containers.

```tsx
<MobileContainer>
  {/* Content with mobile-optimized padding */}
</MobileContainer>
```

#### `MobileHeaderLayout`
Responsive header component with mobile-optimized spacing.

```tsx
<MobileHeaderLayout>
  <h1>App Title</h1>
  <button>Menu</button>
</MobileHeaderLayout>
```

### Kanban-Specific Components

#### `MobileBoardLayout`
Optimized for horizontal scrolling kanban boards on mobile.

```tsx
<MobileBoardLayout>
  {/* Kanban columns */}
</MobileBoardLayout>
```

#### `MobileColumnLayout`
Mobile-optimized column container with responsive widths.

```tsx
<MobileColumnLayout>
  <MobileColumnHeader>Header</MobileColumnHeader>
  <MobileColumnList>List items</MobileColumnList>
  <MobileColumnFooter>Footer</MobileColumnFooter>
</MobileColumnLayout>
```

#### `MobileCard`
Touch-optimized card component with proper touch targets.

```tsx
<MobileCard>
  <h3>Card Title</h3>
  <p>Card content</p>
</MobileCard>
```

#### `MobileButton`
Button with mobile-friendly touch targets (minimum 44px height).

```tsx
<MobileButton variant="outline" size="sm">
  Click me
</MobileButton>
```

## Mobile Utilities

### Hooks

#### `useIsMobile()`
React hook to detect mobile viewport (responsive).

```tsx
const isMobile = useIsMobile();
return isMobile ? <MobileView /> : <DesktopView />;
```

#### `checkIsMobile()`
Static function for mobile detection (SSR-safe).

```tsx
const isMobile = checkIsMobile();
```

### Utility Classes

#### `mobileUtils`
Pre-defined mobile-optimized utility classes:

```tsx
// Touch optimization
mobileUtils.touchManipulation // 'touch-manipulation'
mobileUtils.touchPanY // 'touch-pan-y'

// Text sizes
mobileUtils.mobileText.sm // 'text-sm sm:text-base'
mobileUtils.mobileText.base // 'text-base sm:text-lg'

// Spacing
mobileUtils.mobileSpacing.sm // 'p-2 sm:p-3'
mobileUtils.mobileSpacing.md // 'p-3 sm:p-4'

// Gaps
mobileUtils.mobileGaps.sm // 'gap-2 sm:gap-3'
mobileUtils.mobileGaps.md // 'gap-3 sm:gap-4'

// Touch targets
mobileUtils.minTouchTarget // 'min-h-[44px] min-w-[44px]'
```

### Device Detection

```tsx
import { mobileDevice } from '@/lib/mobile-utils';

// Check device capabilities
const isTouch = mobileDevice.isTouch();
const isIOS = mobileDevice.isIOS();
const isAndroid = mobileDevice.isAndroid();
const isLandscape = mobileDevice.isLandscape();
```

## Usage Patterns

### 1. Basic Mobile-Optimized Kanban Board

```tsx
import {
  MobilePageLayout,
  MobileHeaderLayout,
  MobileContainer,
  MobileBoardLayout,
  MobileColumnLayout,
  MobileColumnHeader,
  MobileColumnList,
  MobileListItem,
  MobileCard,
  MobileButton,
} from '@/components/mobile-layout';

export function KanbanBoard() {
  return (
    <MobilePageLayout>
      <MobileHeaderLayout>
        <h1>My Board</h1>
        <MobileButton variant="outline">Settings</MobileButton>
      </MobileHeaderLayout>
      
      <MobileContainer>
        <MobileBoardLayout>
          <MobileColumnLayout>
            <MobileColumnHeader>
              <h2>To Do</h2>
              <span>3</span>
            </MobileColumnHeader>
            
            <MobileColumnList>
              <MobileListItem>
                <MobileCard>
                  <h3>Task 1</h3>
                  <p>Description</p>
                </MobileCard>
              </MobileListItem>
            </MobileColumnList>
          </MobileColumnLayout>
        </MobileBoardLayout>
      </MobileContainer>
    </MobilePageLayout>
  );
}
```

### 2. Conditional Mobile/Desktop Layouts

```tsx
import { useIsMobile, mobileUtils } from '@/lib/mobile-utils';

export function ResponsiveComponent() {
  const isMobile = useIsMobile();
  
  return (
    <div className={isMobile ? mobileUtils.mobileSpacing.sm : 'p-6'}>
      <h1 className={mobileUtils.mobileText.lg}>
        {isMobile ? 'Mobile' : 'Desktop'} View
      </h1>
    </div>
  );
}
```

### 3. Loading States

```tsx
import { MobileLoadingLayout, MobileContainer } from '@/components/mobile-layout';

export function LoadingState() {
  return (
    <MobileLoadingLayout>
      <MobileContainer>
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </MobileContainer>
    </MobileLoadingLayout>
  );
}
```

## Design Principles

### 1. Mobile-First
All components are designed mobile-first with responsive breakpoints:
- Mobile: Base styles
- Small (640px+): `sm:` prefix
- Medium (768px+): `md:` prefix
- Large (1024px+): `lg:` prefix

### 2. Touch Targets
All interactive elements meet accessibility guidelines:
- Minimum 44px touch targets
- Proper spacing between interactive elements
- Touch-optimized padding and margins

### 3. Performance
Components include performance optimizations:
- Momentum scrolling on iOS (`-webkit-overflow-scrolling: touch`)
- GPU acceleration where appropriate
- Reduced motion support for accessibility

### 4. Accessibility
Built-in accessibility features:
- Proper focus management
- Screen reader support
- High contrast support
- Keyboard navigation

## Responsive Breakpoints

The system uses Tailwind's default breakpoints:
- `sm`: 640px and up
- `md`: 768px and up (tablet and desktop)
- `lg`: 1024px and up
- `xl`: 1280px and up

## Integration with Existing Code

These components are designed to be used alongside your existing components without requiring changes to your current codebase. You can:

1. Wrap existing components with mobile layout containers
2. Gradually migrate components to use mobile utilities
3. Use mobile detection to conditionally render different layouts
4. Apply mobile-specific styles using the utility classes

## Example Integration

```tsx
// Before
export function ExistingKanbanBoard() {
  return (
    <div className="flex gap-4 overflow-x-auto p-4">
      {/* existing column components */}
    </div>
  );
}

// After - wrapped with mobile layout
export function ImprovedKanbanBoard() {
  return (
    <MobileContainer>
      <MobileBoardLayout>
        {/* existing column components */}
      </MobileBoardLayout>
    </MobileContainer>
  );
}
```

This approach allows you to improve mobile experience incrementally without breaking existing functionality.