/**
 * Integration tests for the mobile hamburger menu (initMobileMenu).
 *
 * Each test freshly loads the DOM + main.js so that event listeners
 * are attached to the current elements, not to detached ones from a prior test.
 */

const path = require('path');
const MAIN = path.resolve(__dirname, '../../src/main.js');

function freshLoad() {
  document.documentElement.removeAttribute('data-theme');
  document.body.innerHTML = `
    <button
      id="hamburger"
      type="button"
      aria-expanded="false"
      aria-controls="primary-nav"
      aria-label="Open navigation menu"
    ><span class="hamburger-bar"></span></button>

    <nav id="primary-nav" aria-label="Primary navigation">
      <a href="#about">About</a>
      <a href="#tools">Tools</a>
    </nav>

    <!-- theme-toggle stub so initTheme doesn't error -->
    <button id="theme-toggle" type="button" aria-pressed="false"></button>
  `;

  localStorage.clear();
  jest.resetModules();
  require(MAIN);
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Mobile menu — initial state', () => {
  test('nav does not have is-open class on load', () => {
    freshLoad();
    expect(document.getElementById('primary-nav').classList.contains('is-open')).toBe(false);
  });

  test('hamburger aria-expanded is "false" on load', () => {
    freshLoad();
    expect(document.getElementById('hamburger').getAttribute('aria-expanded')).toBe('false');
  });
});

describe('Mobile menu — open', () => {
  test('hamburger click adds is-open to nav', () => {
    freshLoad();
    document.getElementById('hamburger').click();
    expect(document.getElementById('primary-nav').classList.contains('is-open')).toBe(true);
  });

  test('hamburger click adds is-open to hamburger itself', () => {
    freshLoad();
    document.getElementById('hamburger').click();
    expect(document.getElementById('hamburger').classList.contains('is-open')).toBe(true);
  });

  test('aria-expanded becomes "true" after opening', () => {
    freshLoad();
    document.getElementById('hamburger').click();
    expect(document.getElementById('hamburger').getAttribute('aria-expanded')).toBe('true');
  });

  test('aria-label becomes "Close navigation menu" when open', () => {
    freshLoad();
    document.getElementById('hamburger').click();
    expect(document.getElementById('hamburger').getAttribute('aria-label')).toBe('Close navigation menu');
  });
});

describe('Mobile menu — close', () => {
  test('second hamburger click closes the menu', () => {
    freshLoad();
    const hamburger = document.getElementById('hamburger');
    hamburger.click(); // open
    hamburger.click(); // close
    expect(document.getElementById('primary-nav').classList.contains('is-open')).toBe(false);
    expect(hamburger.getAttribute('aria-expanded')).toBe('false');
  });

  test('Escape key closes an open menu', () => {
    freshLoad();
    document.getElementById('hamburger').click(); // open

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(document.getElementById('primary-nav').classList.contains('is-open')).toBe(false);
  });

  test('clicking an anchor link inside nav closes the menu', () => {
    freshLoad();
    document.getElementById('hamburger').click(); // open

    const link = document.querySelector('#primary-nav a[href^="#"]');
    link.click();

    expect(document.getElementById('primary-nav').classList.contains('is-open')).toBe(false);
  });

  test('clicking outside nav and hamburger closes the menu', () => {
    freshLoad();
    document.getElementById('hamburger').click(); // open

    // Simulate a click on an element outside both nav and hamburger
    const outside = document.createElement('div');
    document.body.appendChild(outside);
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(document.getElementById('primary-nav').classList.contains('is-open')).toBe(false);
  });

  test('Escape does nothing when menu is already closed', () => {
    freshLoad();
    // Menu is closed — Escape should not throw or change state
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(document.getElementById('primary-nav').classList.contains('is-open')).toBe(false);
  });
});
