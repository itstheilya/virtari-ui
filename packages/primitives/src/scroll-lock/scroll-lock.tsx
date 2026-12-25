import * as React from 'react';
import { RemoveScroll } from 'react-remove-scroll';

type RemoveScrollProps = React.ComponentPropsWithoutRef<typeof RemoveScroll>;
interface ScrollLockProps extends Pick<RemoveScrollProps, 'as' | 'allowPinchZoom' | 'shards'> {
  children: React.ReactNode;
}

const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
const USES_KEYS =
  'input, textarea, select, button, summary, audio, video, iframe, [contenteditable]:not([contenteditable="false"])';

/** Whether the page has a scrollbar that takes room, as it does with a mouse on most desktops. */
function hasClassicScrollbar() {
  return typeof window !== 'undefined' && window.innerWidth > document.documentElement.clientWidth;
}

/** Whether something around the target, inside the page, still has room to scroll that way. */
function canScrollInside(target: Element, down: boolean) {
  for (let node: Element | null = target; node && node !== document.body; node = node.parentElement) {
    const room = down ? node.scrollHeight - node.clientHeight - node.scrollTop : node.scrollTop;
    if (room >= 1 && /auto|scroll/.test(getComputedStyle(node).overflowY)) return true;
  }
  return false;
}

/**
 * Keeps the page behind a layer from scrolling, without moving it. Hiding a scrollbar that takes room shifts the
 * page: the space is given back on the right, but a right-to-left page can have its scrollbar on the left. Such a
 * scrollbar therefore stays, and only the wheel, touch and keys are stopped.
 */
const ScrollLock = React.forwardRef<HTMLElement, ScrollLockProps>(function ScrollLock(props, forwardedRef) {
  const [keepsScrollbar] = React.useState(hasClassicScrollbar);

  React.useEffect(() => {
    if (!keepsScrollbar) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (event.defaultPrevented || !SCROLL_KEYS.has(event.key) || !(target instanceof Element)) return;
      // Buttons need Space but scroll the page with the other keys; fields need them all.
      const control = target.closest(USES_KEYS);
      if (control && (event.key === ' ' || !control.matches('button, summary'))) return;
      const down = event.key === ' ' ? !event.shiftKey : /Down|End/.test(event.key);
      if (!canScrollInside(target, down)) event.preventDefault();
    };
    // On the window, so that every handler of the layer has had its turn.
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [keepsScrollbar]);

  return <RemoveScroll {...props} removeScrollBar={!keepsScrollbar} ref={forwardedRef} />;
});

export { ScrollLock };
export type { ScrollLockProps };
