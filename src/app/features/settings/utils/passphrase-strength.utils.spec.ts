import { describe, expect, it } from 'vitest';
import { evaluatePassphraseStrength } from './passphrase-strength.utils';

describe('evaluatePassphraseStrength', () => {
  it('returns weak with score 0 and minLength hint for an empty passphrase', () => {
    const result = evaluatePassphraseStrength('');
    expect(result).toEqual({
      level: 'weak',
      score: 0,
      hints: ['minLength'],
    });
  });

  it('returns weak with score 1 for passphrases shorter than 8 characters', () => {
    const result = evaluatePassphraseStrength('Ab1!');
    expect(result.level).toBe('weak');
    expect(result.score).toBe(1);
    expect(result.hints).toContain('minLength');
  });

  it('penalizes repeated-character passphrases even when length >= 8', () => {
    const result = evaluatePassphraseStrength('aaaaaaaaaaaa');
    expect(result.level).toBe('weak');
    expect(result.score).toBe(1);
    expect(result.hints).toContain('avoidRepetition');
  });

  it('returns fair for 8-11 char passphrases with moderate character diversity', () => {
    const result = evaluatePassphraseStrength('Abcdef12');
    expect(result.level).toBe('fair');
    expect(result.score).toBe(2);
    expect(result.hints).toContain('addLength');
    expect(result.hints).toContain('addSymbols');
  });

  it('returns good for 12+ char passphrases with 3 character classes', () => {
    const result = evaluatePassphraseStrength('Bookstack1234');
    expect(result.level).toBe('good');
    expect(result.score).toBe(3);
    expect(result.hints).toContain('addSymbols');
  });

  it('returns strong with score 4 and no hints for 16+ char passphrases with all 4 classes', () => {
    const result = evaluatePassphraseStrength('BookStack#2026!Secure');
    expect(result).toEqual({
      level: 'strong',
      score: 4,
      hints: [],
    });
  });
});
