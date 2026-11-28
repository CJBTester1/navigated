/**
 * Global test setup — polyfills and mocks for browser APIs absent in jsdom.
 */

// matchMedia — jsdom does not implement it; main.js uses it for dark mode
// and reduced-motion checks. Default: no dark preference, no reduced motion.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// IntersectionObserver — used by scroll-reveal and flowtypes carousel.
// Stub: observe / unobserve do nothing; no callbacks fire.
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  observe() {}
  unobserve() {}
  disconnect() {}
};

// scrollIntoView — jsdom has no layout engine, so this is a no-op stub.
window.HTMLElement.prototype.scrollIntoView = jest.fn();

// scrollY — used by sticky-header logic. Default to 0 (top of page).
Object.defineProperty(window, 'scrollY', {
  writable: true,
  configurable: true,
  value: 0,
});
