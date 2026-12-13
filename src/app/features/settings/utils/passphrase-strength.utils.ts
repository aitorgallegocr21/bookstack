export type PassphraseStrengthLevel = 'weak' | 'fair' | 'good' | 'strong';
export type PassphraseStrengthScore = 0 | 1 | 2 | 3 | 4;
export type PassphraseStrengthHint =
  | 'minLength'
  | 'addLength'
  | 'addUppercase'
  | 'addLowercase'
  | 'addDigits'
  | 'addSymbols'
  | 'avoidRepetition';

export interface PassphraseStrengthResult {
  level: PassphraseStrengthLevel;
  score: PassphraseStrengthScore;
  hints: PassphraseStrengthHint[];
}

const MIN_PASSPHRASE_LENGTH = 8;
const RECOMMENDED_PASSPHRASE_LENGTH = 12;
const STRONG_PASSPHRASE_LENGTH = 16;
const REPEATED_CHAR_PATTERN = /(.)\1{3,}/;

function hasLowCharacterDiversity(passphrase: string): boolean {
  if (REPEATED_CHAR_PATTERN.test(passphrase)) {
    return true;
  }
  const uniqueChars = new Set(passphrase).size;
  return (
    passphrase.length >= MIN_PASSPHRASE_LENGTH &&
    uniqueChars <= Math.min(4, Math.floor(passphrase.length / 3))
  );
}

/**
 * Evaluates local passphrase strength for AES-GCM backup encryption without any network or dictionary calls.
 */
export function evaluatePassphraseStrength(passphrase: string): PassphraseStrengthResult {
  if (passphrase.length === 0) {
    return { level: 'weak', score: 0, hints: ['minLength'] };
  }

  const hasLower = /[a-z]/.test(passphrase);
  const hasUpper = /[A-Z]/.test(passphrase);
  const hasDigit = /[0-9]/.test(passphrase);
  const hasSymbol = /[^a-zA-Z0-9]/.test(passphrase);
  const classCount = Number(hasLower) + Number(hasUpper) + Number(hasDigit) + Number(hasSymbol);
  const lowDiversity = hasLowCharacterDiversity(passphrase);

  const hints: PassphraseStrengthHint[] = [];
  if (passphrase.length < MIN_PASSPHRASE_LENGTH) {
    hints.push('minLength');
  } else if (passphrase.length < RECOMMENDED_PASSPHRASE_LENGTH) {
    hints.push('addLength');
  }
  if (!hasUpper) hints.push('addUppercase');
  if (!hasLower) hints.push('addLowercase');
  if (!hasDigit) hints.push('addDigits');
  if (!hasSymbol) hints.push('addSymbols');
  if (lowDiversity) hints.push('avoidRepetition');

  if (passphrase.length < MIN_PASSPHRASE_LENGTH) {
    return { level: 'weak', score: 1, hints };
  }

  let rawScore = 1;
  if (passphrase.length >= RECOMMENDED_PASSPHRASE_LENGTH) {
    rawScore += 1;
  }
  if (passphrase.length >= STRONG_PASSPHRASE_LENGTH) {
    rawScore += 1;
  }
  if (classCount >= 3) {
    rawScore += 1;
  }
  if (classCount === 4 && passphrase.length >= RECOMMENDED_PASSPHRASE_LENGTH) {
    rawScore += 1;
  }
  if (lowDiversity) {
    rawScore = Math.max(1, rawScore - 1);
  }

  const score = Math.min(4, Math.max(1, rawScore)) as PassphraseStrengthScore;
  const level: PassphraseStrengthLevel =
    score >= 4 ? 'strong' : score === 3 ? 'good' : score === 2 ? 'fair' : 'weak';

  return { level, score, hints };
}
