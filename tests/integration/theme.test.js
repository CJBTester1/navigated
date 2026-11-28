/**
 * Integration tests for the theme toggle feature (initTheme).
 *
 * Strategy: set up a minimal DOM fixture, require main.js (which executes the
 * IIFE and calls init()), then assert observable DOM state and localStorage.
 */

const path = require('path');
const MAIN = path.resolve(__dirname, '../../src/main.js');
const STORAGE_KEY = 'navigated-theme';

function freshLoad(storedTheme = null) {
  // Reset html element state
  document.documentElement.removeAttribute('data-theme');

  // Provide only the DOM nodes that initTheme() needs
  document.body.innerHTML = `
    <button
      id="theme-toggle"
      type="button"
      aria-pressed="false"
      aria-label="Switch to dark mode"
    ></button>
  `;

  localStorage.clear();
  if (storedTheme) {
    localStorage.setItem(STORAGE_KEY, storedTheme);
  }

  jest.resetModules();
  require(MAIN);
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Theme — initial state', () => {
  test('defaults to light theme when no preference is stored', () => {
    freshLoad();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  test('restores dark theme from localStorage on load', () => {
    freshLoad('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  test('restores light theme from localStorage on load', () => {
    freshLoad('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });
});

describe('Theme — toggle button', () => {
  test('first click switches light → dark', () => {
    freshLoad();
    document.getElementById('theme-toggle').click();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  test('second click switches dark → light', () => {
    freshLoad();
    const btn = document.getElementById('theme-toggle');
    btn.click();
    btn.click();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  test('toggle persists new theme to localStorage', () => {
    freshLoad();
    document.getElementById('theme-toggle').click();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');
  });
});

describe('Theme — ARIA attributes', () => {
  test('aria-pressed is "false" in light mode', () => {
    freshLoad();
    expect(document.getElementById('theme-toggle').getAttribute('aria-pressed')).toBe('false');
  });

  test('aria-pressed becomes "true" after switching to dark', () => {
    freshLoad();
    document.getElementById('theme-toggle').click();
    expect(document.getElementById('theme-toggle').getAttribute('aria-pressed')).toBe('true');
  });

  test('aria-label updates to "Switch to light mode" when in dark mode', () => {
    freshLoad();
    document.getElementById('theme-toggle').click();
    expect(document.getElementById('theme-toggle').getAttribute('aria-label')).toBe('Switch to light mode');
  });

  test('aria-label reverts to "Switch to dark mode" when back in light mode', () => {
    freshLoad();
    const btn = document.getElementById('theme-toggle');
    btn.click(); // → dark
    btn.click(); // → light
    expect(btn.getAttribute('aria-label')).toBe('Switch to dark mode');
  });
});
