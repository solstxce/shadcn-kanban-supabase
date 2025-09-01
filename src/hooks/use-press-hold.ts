import { useCallback, useState } from 'react';

interface PressHoldState {
  isPressed: boolean;
  startTime: number;
  timer: NodeJS.Timeout | null;
  element: HTMLElement | null;
  data: unknown;
}

interface UsePressHoldOptions {
  onPressStart?: (data: unknown) => void;
  onPressHold?: (data: unknown, element: HTMLElement) => void;
  onPressEnd?: (data: unknown) => void;
  onPressCancel?: (data: unknown) => void;
  holdDuration?: number; // in milliseconds
}

export function usePressHold({
  onPressStart,
  onPressHold,
  onPressEnd,
  onPressCancel,
  holdDuration = 500, // 500ms default
}: UsePressHoldOptions = {}) {
  const [pressState, setPressState] = useState<PressHoldState>({
    isPressed: false,
    startTime: 0,
    timer: null,
    element: null,
    data: null,
  });

  const handleTouchStart = useCallback(
    (event: TouchEvent, data: unknown, targetElement?: HTMLElement) => {
      const element = targetElement || (event.target as HTMLElement);
      const cardElement = element.closest('[role="button"][aria-roledescription="draggable"]') as HTMLElement || element;
      
      const startTime = Date.now();
      
      // Clear any existing timer
      if (pressState.timer) {
        clearTimeout(pressState.timer);
      }
      
      // Start the hold timer
      const timer = setTimeout(() => {
        // Add haptic feedback
        if ('vibrate' in navigator) {
          navigator.vibrate(100);
        }
        
        // Trigger hold event
        onPressHold?.(data, cardElement);
        
        setPressState(prev => ({ ...prev, isPressed: true }));
      }, holdDuration);

      setPressState({
        isPressed: false,
        startTime,
        timer,
        element: cardElement,
        data,
      });

      onPressStart?.(data);
      
      // Prevent default to avoid text selection and other touch behaviors
      event.preventDefault();
      event.stopPropagation();
    },
    [pressState.timer, holdDuration, onPressStart, onPressHold],
  );

  const handleTouchMove = useCallback(
    (event: TouchEvent) => {
      // If the user moves too much, cancel the press hold
      if (pressState.timer && pressState.element) {
        const touch = event.touches[0];
        const rect = pressState.element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const distance = Math.sqrt(
          Math.pow(touch.clientX - centerX, 2) + Math.pow(touch.clientY - centerY, 2)
        );
        
        // Cancel if moved more than 20px from center
        if (distance > 20) {
          clearTimeout(pressState.timer);
          onPressCancel?.(pressState.data);
          setPressState(prev => ({ ...prev, timer: null }));
        }
      }
      
      event.preventDefault();
    },
    [pressState, onPressCancel],
  );

  const handleTouchEnd = useCallback(
    (event: TouchEvent) => {
      // Clear the timer if it's still running
      if (pressState.timer) {
        clearTimeout(pressState.timer);
        
        // If it was a quick tap (not a hold), treat as normal click
        const duration = Date.now() - pressState.startTime;
        if (duration < holdDuration && pressState.element) {
          pressState.element.click();
        }
      }

      onPressEnd?.(pressState.data);
      
      setPressState({
        isPressed: false,
        startTime: 0,
        timer: null,
        element: null,
        data: null,
      });
      
      event.preventDefault();
      event.stopPropagation();
    },
    [pressState, holdDuration, onPressEnd],
  );

  const handleTouchCancel = useCallback(
    () => {
      if (pressState.timer) {
        clearTimeout(pressState.timer);
      }
      
      onPressCancel?.(pressState.data);
      
      setPressState({
        isPressed: false,
        startTime: 0,
        timer: null,
        element: null,
        data: null,
      });
    },
    [pressState, onPressCancel],
  );

  return {
    isPressed: pressState.isPressed,
    handleTouchStart: (event: TouchEvent, data: unknown, targetElement?: HTMLElement) => 
      handleTouchStart(event, data, targetElement),
    handleTouchMove,
    handleTouchEnd,
    handleTouchCancel,
  };
}