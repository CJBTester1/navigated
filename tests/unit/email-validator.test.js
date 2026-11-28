/**
 * Unit tests for the email validation regex used in both subscribe forms.
 *
 * The regex is: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
 * It is replicated here verbatim from src/main.js so we test the exact pattern
 * without needing to reach into the IIFE.
 */

const isValidEmail = (val) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

describe('isValidEmail', () => {
  describe('valid addresses', () => {
    test.each([
      ['standard address', 'user@example.com'],
      ['dot in local part', 'first.last@example.com'],
      ['plus tag', 'user+tag@example.com'],
      ['subdomain', 'user@mail.example.com'],
      ['country TLD', 'user@example.co.uk'],
      ['numeric local part', '123@example.com'],
      ['surrounding whitespace is trimmed', '  user@example.com  '],
    ])('%s: %s', (_label, email) => {
      expect(isValidEmail(email)).toBe(true);
    });
  });

  describe('invalid addresses', () => {
    test.each([
      ['empty string', ''],
      ['no at-sign', 'notanemail'],
      ['missing local part', '@example.com'],
      ['missing domain', 'user@'],
      ['no TLD dot', 'user@example'],
      ['space in local part', 'user name@example.com'],
      ['space in domain', 'user@exam ple.com'],
      ['double at-sign', 'user@@example.com'],
      ['only whitespace', '   '],
    ])('%s: "%s"', (_label, email) => {
      expect(isValidEmail(email)).toBe(false);
    });
  });
});
