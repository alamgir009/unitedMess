/**
 * Disables Safari/WebKit two-finger pinch zoom gestures on mobile and touch viewports
 * where `<meta name="viewport" content="user-scalable=no">` alone can be ignored.
 * Scoped to viewports <= 1023px or coarse pointers so desktop zoom remains unaffected.
 */
const MOBILE_ZOOM_MEDIA_QUERY = '(max-width: 1023px), (pointer: coarse)';
const GESTURE_EVENTS = ['gesturestart', 'gesturechange', 'gestureend'];

export function registerMobileZoomLock(targetDocument = typeof document !== 'undefined' ? document : null, targetWindow = typeof window !== 'undefined' ? window : null) {
  if (!targetDocument || !targetWindow || typeof targetWindow.matchMedia !== 'function') {
    return () => {};
  }

  const mediaQuery = targetWindow.matchMedia(MOBILE_ZOOM_MEDIA_QUERY);

  const preventGestureZoom = (event) => {
    if (mediaQuery.matches && event.cancelable !== false) {
      event.preventDefault();
    }
  };

  for (const eventName of GESTURE_EVENTS) {
    targetDocument.addEventListener(eventName, preventGestureZoom, { passive: false });
  }

  return () => {
    for (const eventName of GESTURE_EVENTS) {
      targetDocument.removeEventListener(eventName, preventGestureZoom);
    }
  };
}
