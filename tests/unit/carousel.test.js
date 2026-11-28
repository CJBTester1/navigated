/**
 * Unit tests for carousel utility functions.
 *
 * getSlidesPerView() and getMaxIndex() are pure functions inside the IIFE
 * in src/main.js. We replicate them here verbatim and test the boundary
 * conditions for all three viewport breakpoints.
 */

// ─── Logic (mirrored from main.js initToolFilters) ────────────────────────────

function getSlidesPerView(width) {
  if (width <= 640) return 1;
  if (width <= 1024) return 2;
  return 4;
}

function getMaxIndex(slideCount, slidesPerView) {
  return Math.max(0, slideCount - slidesPerView);
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('getSlidesPerView', () => {
  describe('mobile (≤ 640 px) → 1 slide', () => {
    test.each([
      [320],
      [375],
      [640],
    ])('width %i → 1', (w) => {
      expect(getSlidesPerView(w)).toBe(1);
    });
  });

  describe('tablet (641–1024 px) → 2 slides', () => {
    test.each([
      [641],
      [768],
      [1024],
    ])('width %i → 2', (w) => {
      expect(getSlidesPerView(w)).toBe(2);
    });
  });

  describe('desktop (> 1024 px) → 4 slides', () => {
    test.each([
      [1025],
      [1280],
      [1920],
    ])('width %i → 4', (w) => {
      expect(getSlidesPerView(w)).toBe(4);
    });
  });
});

describe('getMaxIndex', () => {
  test('slides equal to viewport → max index is 0 (no scrolling needed)', () => {
    expect(getMaxIndex(4, 4)).toBe(0);
  });

  test('fewer slides than viewport → max index is 0', () => {
    expect(getMaxIndex(2, 4)).toBe(0);
    expect(getMaxIndex(1, 4)).toBe(0);
  });

  test('more slides than viewport → correct upper scroll boundary', () => {
    expect(getMaxIndex(8, 4)).toBe(4);
    expect(getMaxIndex(6, 2)).toBe(4);
    expect(getMaxIndex(5, 1)).toBe(4);
  });

  test('never returns a negative index', () => {
    expect(getMaxIndex(0, 4)).toBe(0);
    expect(getMaxIndex(1, 10)).toBe(0);
  });
});
