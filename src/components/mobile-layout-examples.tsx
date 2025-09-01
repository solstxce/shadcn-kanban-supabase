/**
 * Mobile Layout Usage Examples
 * 
 * This file demonstrates how to use the mobile layout components
 * to create mobile-optimized interfaces.
 */

import {
  MobileContainer,
  MobileBoardLayout,
  MobileColumnLayout,
  MobileColumnHeader,
  MobileColumnList,
  MobileListItem,
  MobileCard,
  MobileButton,
  MobileColumnFooter,
  MobileHeaderLayout,
  MobileLoadingLayout,
  MobilePageLayout,
} from '@/components/mobile-layout';
import { useIsMobile, mobileUtils } from '@/lib/mobile-utils';

// Example 1: Mobile-optimized Kanban Board
export function ExampleKanbanBoard() {
  return (
    <MobilePageLayout>
      <MobileHeaderLayout>
        <h1 className="text-lg font-semibold">My Board</h1>
        <MobileButton variant="outline" size="sm">
          Settings
        </MobileButton>
      </MobileHeaderLayout>
      
      <MobileContainer>
        <MobileBoardLayout>
          <MobileColumnLayout>
            <MobileColumnHeader>
              <h2 className="font-medium">To Do</h2>
              <span className="text-sm text-muted-foreground">3</span>
            </MobileColumnHeader>
            
            <MobileColumnList>
              <MobileListItem>
                <MobileCard>
                  <div className="space-y-1">
                    <h3 className="font-medium">Task 1</h3>
                    <p className="text-sm text-muted-foreground">Description</p>
                  </div>
                </MobileCard>
              </MobileListItem>
              
              <MobileListItem>
                <MobileCard>
                  <div className="space-y-1">
                    <h3 className="font-medium">Task 2</h3>
                    <p className="text-sm text-muted-foreground">Description</p>
                  </div>
                </MobileCard>
              </MobileListItem>
            </MobileColumnList>
            
            <MobileColumnFooter>
              <MobileButton variant="ghost" size="sm">
                + Add task
              </MobileButton>
            </MobileColumnFooter>
          </MobileColumnLayout>
          
          {/* Add more columns as needed */}
        </MobileBoardLayout>
      </MobileContainer>
    </MobilePageLayout>
  );
}

// Example 2: Loading state with mobile layout
export function ExampleLoadingState() {
  return (
    <MobileLoadingLayout>
      <MobileHeaderLayout>
        <div className="h-6 w-32 bg-muted animate-pulse rounded" />
        <div className="h-8 w-16 bg-muted animate-pulse rounded" />
      </MobileHeaderLayout>
      
      <MobileContainer>
        <MobileBoardLayout>
          {[1, 2, 3].map((i) => (
            <MobileColumnLayout key={i}>
              <MobileColumnHeader>
                <div className="h-5 w-20 bg-muted animate-pulse rounded" />
                <div className="h-4 w-8 bg-muted animate-pulse rounded" />
              </MobileColumnHeader>
              
              <MobileColumnList>
                {[1, 2].map((j) => (
                  <MobileListItem key={j}>
                    <div className="p-2 sm:p-3 rounded-lg border border-border">
                      <div className="space-y-2">
                        <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
                        <div className="h-3 w-1/2 bg-muted animate-pulse rounded" />
                      </div>
                    </div>
                  </MobileListItem>
                ))}
              </MobileColumnList>
            </MobileColumnLayout>
          ))}
        </MobileBoardLayout>
      </MobileContainer>
    </MobileLoadingLayout>
  );
}

// Example 3: Using mobile utilities conditionally
export function ExampleConditionalLayout() {
  const isMobile = useIsMobile();
  
  return (
    <div className={isMobile ? mobileUtils.mobileSpacing.sm : 'p-6'}>
      <div className={mobileUtils.mobileText.lg}>
        {isMobile ? 'Mobile View' : 'Desktop View'}
      </div>
      
      <div className={mobileUtils.mobileGaps.md}>
        <MobileCard className={mobileUtils.minTouchTarget}>
          Content with proper touch targets
        </MobileCard>
      </div>
    </div>
  );
}

// Example 4: Custom mobile-optimized component
export function ExampleCustomMobileComponent({
  title,
  items,
}: {
  title: string;
  items: Array<{ id: string; content: string }>;
}) {
  const isMobile = useIsMobile();
  
  return (
    <MobileColumnLayout>
      <MobileColumnHeader>
        <h2 className={`font-medium ${mobileUtils.mobileText.base}`}>
          {title}
        </h2>
        <span className={`${mobileUtils.mobileText.sm} text-muted-foreground`}>
          {items.length}
        </span>
      </MobileColumnHeader>
      
      <MobileColumnList>
        {items.map((item) => (
          <MobileListItem key={item.id}>
            <MobileCard 
              className={`
                ${mobileUtils.mobileSpacing.sm}
                ${isMobile ? 'active:scale-95' : 'hover:shadow-md'}
                transition-all duration-200
              `}
            >
              <div className={mobileUtils.mobileText.sm}>
                {item.content}
              </div>
            </MobileCard>
          </MobileListItem>
        ))}
      </MobileColumnList>
      
      <MobileColumnFooter>
        <MobileButton 
          variant="ghost" 
          size="sm"
          className={mobileUtils.minTouchTarget}
        >
          + Add item
        </MobileButton>
      </MobileColumnFooter>
    </MobileColumnLayout>
  );
}

// Example 5: Responsive grid layout
export function ExampleResponsiveGrid() {
  return (
    <MobileContainer>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <MobileCard key={i} className="p-4">
            <h3 className={mobileUtils.mobileText.base}>Card {i}</h3>
            <p className={mobileUtils.mobileText.sm}>
              This is a responsive card that adapts to mobile and desktop layouts.
            </p>
          </MobileCard>
        ))}
      </div>
    </MobileContainer>
  );
}

// Example 6: Mobile-first navigation
export function ExampleMobileNavigation() {
  const isMobile = useIsMobile();
  
  if (isMobile) {
    return (
      <MobileHeaderLayout className="sticky top-0 z-10">
        <button className={`${mobileUtils.minTouchTarget} flex items-center justify-center`}>
          ☰
        </button>
        <h1 className={mobileUtils.mobileText.lg}>App Title</h1>
        <button className={`${mobileUtils.minTouchTarget} flex items-center justify-center`}>
          ⋮
        </button>
      </MobileHeaderLayout>
    );
  }
  
  return (
    <header className="flex items-center justify-between p-4 border-b">
      <h1 className="text-xl font-semibold">App Title</h1>
      <nav className="flex gap-4">
        <button className="px-4 py-2 hover:bg-accent rounded">Home</button>
        <button className="px-4 py-2 hover:bg-accent rounded">About</button>
        <button className="px-4 py-2 hover:bg-accent rounded">Contact</button>
      </nav>
    </header>
  );
}