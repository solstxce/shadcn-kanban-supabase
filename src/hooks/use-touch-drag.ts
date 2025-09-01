import { useCallback, useRef, useState } from 'react';

interface TouchDragState {
  isDragging: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  element: HTMLElement | null;
  data: unknown;
}

interface UseTouchDragOptions {
  onDragStart?: (data: unknown) => void;
  onDragMove?: (data: unknown, x: number, y: number) => void;
  onDragEnd?: (data: unknown, dropTarget: HTMLElement | null) => void;
  onDragCancel?: (data: unknown) => void;
  dragThreshold?: number;
}

export function useTouchDrag({
  onDragStart,
  onDragMove,
  onDragEnd,
  onDragCancel,
  dragThreshold = 10,
}: UseTouchDragOptions = {}) {
  const [dragState, setDragState] = useState<TouchDragState>({
    isDragging: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    element: null,
    data: null,
  });

  const dragPreview = useRef<HTMLElement | null>(null);

  const handleTouchStart = useCallback(
    (event: TouchEvent, data: unknown, targetElement?: HTMLElement) => {
      const touch = event.touches[0];
      // Use the provided target element or fall back to the event target
      const element = targetElement || (event.target as HTMLElement);
      
      // Ensure we're targeting the specific card element, not a parent
      const cardElement = element.closest('[role="button"][aria-roledescription="draggable"]') as HTMLElement || element;
      
      setDragState({
        isDragging: false,
        startX: touch.clientX,
        startY: touch.clientY,
        currentX: touch.clientX,
        currentY: touch.clientY,
        element: cardElement,
        data,
      });

      // Prevent default to avoid scrolling while potentially dragging
      event.preventDefault();
      event.stopPropagation();
    },
    [],
  );

  const handleTouchMove = useCallback(
    (event: TouchEvent) => {
      if (!dragState.element) return;

      const touch = event.touches[0];
      const deltaX = Math.abs(touch.clientX - dragState.startX);
      const deltaY = Math.abs(touch.clientY - dragState.startY);

      // Start dragging if we've moved beyond the threshold
      if (!dragState.isDragging && (deltaX > dragThreshold || deltaY > dragThreshold)) {
        setDragState(prev => ({ ...prev, isDragging: true }));
        onDragStart?.(dragState.data);

        // Add haptic feedback on mobile devices
        if ('vibrate' in navigator) {
          navigator.vibrate(50);
        }

        // Add class to body to prevent unwanted interactions
        document.body.classList.add('mobile-drag-active');

        // Create visual feedback - clone only the card element
        if (dragState.element) {
          const rect = dragState.element.getBoundingClientRect();
          
          // Create a simplified clone instead of full DOM clone
          const clone = document.createElement('div');
          clone.innerHTML = dragState.element.innerHTML;
          clone.className = dragState.element.className;
          
          clone.style.position = 'fixed';
          clone.style.top = `${rect.top}px`;
          clone.style.left = `${rect.left}px`;
          clone.style.width = `${rect.width}px`;
          clone.style.height = `${rect.height}px`;
          clone.style.zIndex = '9999';
          clone.style.transform = 'rotate(3deg)';
          clone.style.opacity = '0.8';
          clone.style.pointerEvents = 'none';
          clone.style.transition = 'none';
          clone.style.boxShadow = '0 10px 25px rgba(0,0,0,0.2)';
          clone.classList.add('mobile-drag-preview');
          
          document.body.appendChild(clone);
          dragPreview.current = clone;

          // Make original element semi-transparent
          dragState.element.style.opacity = '0.5';
          dragState.element.style.transform = 'scale(0.95)';
          dragState.element.classList.add('mobile-drag-source');
        }
      }

      if (dragState.isDragging) {
        const newX = touch.clientX;
        const newY = touch.clientY;

        setDragState(prev => ({
          ...prev,
          currentX: newX,
          currentY: newY,
        }));

        // Update preview position
        if (dragPreview.current) {
          const deltaX = newX - dragState.startX;
          const deltaY = newY - dragState.startY;
          dragPreview.current.style.transform = `translate(${deltaX}px, ${deltaY}px) rotate(3deg)`;
        }

        onDragMove?.(dragState.data, newX, newY);
        event.preventDefault();
      }
    },
    [dragState, dragThreshold, onDragStart, onDragMove],
  );

  const handleTouchEnd = useCallback(
    (event: TouchEvent) => {
      if (dragState.isDragging) {
        const touch = event.changedTouches[0];
        const elementBelow = document.elementFromPoint(touch.clientX, touch.clientY);
        
        // Find the drop target (look for data-drop-target attribute or specific classes)
        let dropTarget: HTMLElement | null = null;
        let current = elementBelow as HTMLElement;
        
        while (current && current !== document.body) {
          if (current.hasAttribute('data-drop-target') || 
              current.classList.contains('kanban-column') ||
              current.closest('[data-drop-target]')) {
            dropTarget = current.closest('[data-drop-target]') || current;
            break;
          }
          current = current.parentElement!;
        }

        onDragEnd?.(dragState.data, dropTarget);
      } else if (dragState.element && !dragState.isDragging) {
        // This was a tap, not a drag - trigger click
        dragState.element.click();
      }

      // Cleanup
      if (dragPreview.current) {
        document.body.removeChild(dragPreview.current);
        dragPreview.current = null;
      }

      // Remove drag class from body
      document.body.classList.remove('mobile-drag-active');

      if (dragState.element) {
        dragState.element.style.opacity = '';
        dragState.element.style.transform = '';
        dragState.element.classList.remove('mobile-drag-source');
      }

      setDragState({
        isDragging: false,
        startX: 0,
        startY: 0,
        currentX: 0,
        currentY: 0,
        element: null,
        data: null,
      });
    },
    [dragState, onDragEnd],
  );

  const handleTouchCancel = useCallback(
    () => {
      if (dragState.isDragging) {
        onDragCancel?.(dragState.data);
      }

      // Cleanup
      if (dragPreview.current) {
        document.body.removeChild(dragPreview.current);
        dragPreview.current = null;
      }

      // Remove drag class from body
      document.body.classList.remove('mobile-drag-active');

      if (dragState.element) {
        dragState.element.style.opacity = '';
        dragState.element.style.transform = '';
        dragState.element.classList.remove('mobile-drag-source');
      }

      setDragState({
        isDragging: false,
        startX: 0,
        startY: 0,
        currentX: 0,
        currentY: 0,
        element: null,
        data: null,
      });
    },
    [dragState, onDragCancel],
  );

  return {
    isDragging: dragState.isDragging,
    handleTouchStart: (event: TouchEvent, data: unknown, targetElement?: HTMLElement) => 
      handleTouchStart(event, data, targetElement),
    handleTouchMove,
    handleTouchEnd,
    handleTouchCancel,
  };
}