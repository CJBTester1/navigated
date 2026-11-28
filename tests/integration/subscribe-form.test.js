/**
 * Integration tests for the email subscribe form (initSubscribeForm).
 *
 * Covers: empty submission, invalid email, valid email, aria-invalid flag,
 * error clearing on input, and the "newsletter coming soon" state.
 *
 * Sign-ups are not connected to any service, so a valid submission must show
 * an honest "coming soon" message, never claim the visitor is subscribed, and
 * never send or store the email address.
 */

const path = require('path');
const MAIN = path.resolve(__dirname, '../../src/main.js');

function freshLoad() {
  document.documentElement.removeAttribute('data-theme');
  document.body.innerHTML = `
    <form id="subscribe-form">
      <input id="email-input" type="email" />
      <span id="email-error" class="sr-only"></span>
      <button type="submit">Subscribe</button>
    </form>
    <div id="subscribe-success" hidden role="status"><p>You're on the path. Check your inbox for your first guide.</p></div>

    <!-- theme-toggle stub -->
    <button id="theme-toggle" type="button" aria-pressed="false"></button>
  `;

  localStorage.clear();
  jest.resetModules();
  require(MAIN);
}

function submitForm(emailValue) {
  document.getElementById('email-input').value = emailValue;
  document.getElementById('subscribe-form').dispatchEvent(
    new Event('submit', { bubbles: true, cancelable: true })
  );
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Subscribe form — validation errors', () => {
  test('empty submission shows "please enter" error', () => {
    freshLoad();
    submitForm('');
    const err = document.getElementById('email-error');
    expect(err.textContent).toBe('Please enter your email address.');
    expect(err.classList.contains('sr-only')).toBe(false);
  });

  test('invalid email shows "valid email" error', () => {
    freshLoad();
    submitForm('notanemail');
    const err = document.getElementById('email-error');
    expect(err.textContent).toBe('Please enter a valid email address.');
    expect(err.classList.contains('sr-only')).toBe(false);
  });

  test('input is marked aria-invalid on error', () => {
    freshLoad();
    submitForm('bad@');
    expect(document.getElementById('email-input').getAttribute('aria-invalid')).toBe('true');
  });

  test('form is NOT hidden when validation fails', () => {
    freshLoad();
    submitForm('bademail');
    expect(document.getElementById('subscribe-form').hasAttribute('hidden')).toBe(false);
  });

  test('success message remains hidden when validation fails', () => {
    freshLoad();
    submitForm('bademail');
    expect(document.getElementById('subscribe-success').hasAttribute('hidden')).toBe(true);
  });
});

describe('Subscribe form — coming soon (nothing is stored)', () => {
  test('valid email hides the form', () => {
    freshLoad();
    submitForm('user@example.com');
    expect(document.getElementById('subscribe-form').hasAttribute('hidden')).toBe(true);
  });

  test('valid email reveals the success message', () => {
    freshLoad();
    submitForm('user@example.com');
    expect(document.getElementById('subscribe-success').hasAttribute('hidden')).toBe(false);
  });
});

describe('Subscribe form — honesty', () => {
  test('message says "coming soon" and does not claim a subscription', () => {
    freshLoad();
    submitForm('user@example.com');
    const text = document.getElementById('subscribe-success').textContent;
    expect(text).toMatch(/coming soon/i);
    expect(text).toMatch(/no email address was saved/i);
    expect(text).not.toMatch(/on the path|check your inbox/i);
  });

  test('valid email is not sent anywhere or written to storage', () => {
    global.fetch = jest.fn();
    const beacon = jest.fn();
    navigator.sendBeacon = beacon;
    freshLoad();
    submitForm('user@example.com');
    expect(global.fetch).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
    const stored = JSON.stringify(Object.entries(localStorage));
    expect(stored).not.toContain('user@example.com');
    delete global.fetch;
    delete navigator.sendBeacon;
  });
});

describe('Subscribe form — error clearing', () => {
  test('typing into the input clears the error message', () => {
    freshLoad();
    submitForm('bad'); // trigger error
    const input = document.getElementById('email-input');
    input.dispatchEvent(new Event('input'));
    const err = document.getElementById('email-error');
    expect(err.textContent).toBe('');
    expect(err.classList.contains('sr-only')).toBe(true);
  });

  test('typing removes aria-invalid from input', () => {
    freshLoad();
    submitForm('bad');
    const input = document.getElementById('email-input');
    input.dispatchEvent(new Event('input'));
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });
});

describe('Learn page waitlist form — coming soon (nothing is stored)', () => {
  function loadLearn() {
    document.documentElement.removeAttribute('data-theme');
    document.body.innerHTML = `
      <form id="subscribe-form-learn">
        <input id="email-input-learn" type="email" />
        <span id="email-error-learn" class="sr-only"></span>
        <button type="submit">Join Waitlist</button>
      </form>
      <div id="subscribe-success-learn" hidden tabindex="-1"><p>You're on the path. Check your inbox for your first guide.</p></div>
      <button id="theme-toggle" type="button" aria-pressed="false"></button>
    `;
    localStorage.clear();
    jest.resetModules();
    require(MAIN);
  }

  function submitLearn(value) {
    document.getElementById('email-input-learn').value = value;
    document.getElementById('subscribe-form-learn').dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
  }

  test('valid email shows the coming-soon message, not a subscription claim', () => {
    loadLearn();
    submitLearn('user@example.com');
    const box = document.getElementById('subscribe-success-learn');
    expect(box.hasAttribute('hidden')).toBe(false);
    expect(box.textContent).toMatch(/coming soon/i);
    expect(box.textContent).not.toMatch(/on the path|check your inbox/i);
  });

  test('invalid email still shows a validation error', () => {
    loadLearn();
    submitLearn('nope');
    expect(document.getElementById('email-error-learn').textContent)
      .toBe('Please enter a valid email address.');
  });
});
