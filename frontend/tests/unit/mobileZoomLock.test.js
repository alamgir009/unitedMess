import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registerMobileZoomLock } from '@/core/utils/mobileZoomLock';

const FRONTEND_ROOT = resolve(import.meta.dirname, '..', '..');

describe('mobile zoom lock', () => {
  it('locks pinch-zoom and scale bounds in index.html viewport metadata', () => {
    const html = readFileSync(resolve(FRONTEND_ROOT, 'index.html'), 'utf8');
    const viewportMatch = html.match(/<meta\s+name="viewport"\s+content="([^"]+)"/i);

    expect(viewportMatch).not.toBeNull();
    const content = viewportMatch[1];
    expect(content).toContain('width=device-width');
    expect(content).toContain('initial-scale=1.0');
    expect(content).toContain('minimum-scale=1.0');
    expect(content).toContain('maximum-scale=1.0');
    expect(content).toContain('user-scalable=no');
  });

  it('defines touch-action pan lock and 16px mobile input token in base styles', () => {
    const primitivesCss = readFileSync(resolve(FRONTEND_ROOT, 'src/styles/tokens/primitives.css'), 'utf8');
    const resetCss = readFileSync(resolve(FRONTEND_ROOT, 'src/styles/base/reset.css'), 'utf8');

    expect(primitivesCss).toContain('--fs-input-touch: 1rem;');
    expect(resetCss).toContain('-webkit-text-size-adjust: 100%;');
    expect(resetCss).toContain('text-size-adjust: 100%;');
    expect(resetCss).toContain('@media (max-width: 1023px), (pointer: coarse)');
    expect(resetCss).toContain('touch-action: pan-x pan-y;');
    expect(resetCss).toContain('touch-action: manipulation;');
    expect(resetCss).toContain('font-size: var(--fs-input-touch);');
  });

  it('prevents WebKit pinch gesture events on mobile/coarse pointers and leaves desktop untouched', () => {
    const listeners = new Map();
    const mockDoc = {
      addEventListener: vi.fn((type, fn) => listeners.set(type, fn)),
      removeEventListener: vi.fn((type) => listeners.delete(type)),
    };

    const mobileMedia = { matches: true };
    const cleanup = registerMobileZoomLock(mockDoc, { matchMedia: () => mobileMedia });

    expect(mockDoc.addEventListener).toHaveBeenCalledTimes(3);

    for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
      const event = { cancelable: true, preventDefault: vi.fn() };
      listeners.get(type)(event);
      expect(event.preventDefault).toHaveBeenCalledTimes(1);
    }

    mobileMedia.matches = false;
    const desktopEvent = { cancelable: true, preventDefault: vi.fn() };
    listeners.get('gesturestart')(desktopEvent);
    expect(desktopEvent.preventDefault).not.toHaveBeenCalled();

    cleanup();
    expect(mockDoc.removeEventListener).toHaveBeenCalledTimes(3);
  });
});
