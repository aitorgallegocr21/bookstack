import { describe, expect, it } from 'vitest';
import { Book } from '@domain/books/models/book.model';
import {
  canonicalizeBookFormat,
  deduplicateBookFormats,
  getBookFormats,
  matchesBookFormats,
  withAddedBookFormat,
} from './book-format.utils';

describe('book-format.utils', () => {
  it('canonicalizes common format aliases', () => {
    expect(canonicalizeBookFormat('physical')).toBe('Físico');
    expect(canonicalizeBookFormat('digital')).toBe('Ebook');
    expect(canonicalizeBookFormat('audiobook')).toBe('Audiolibro');
    expect(canonicalizeBookFormat('Manga')).toBe('Manga');
  });

  it('deduplicates and canonicalizes formats preserving first-seen order', () => {
    expect(deduplicateBookFormats(['physical', 'Ebook', 'Físico', 'digital'])).toEqual([
      'Físico',
      'Ebook',
    ]);
    expect(deduplicateBookFormats([{ id: '1', name: 'hardcover' }, 'Audiolibro'])).toEqual([
      'Físico',
      'Audiolibro',
    ]);
  });

  it('returns formats[] when present and falls back to legacy format or Físico', () => {
    expect(getBookFormats({ formats: ['Físico', 'Ebook'], format: 'Físico' })).toEqual([
      'Físico',
      'Ebook',
    ]);
    expect(getBookFormats({ format: 'digital' })).toEqual(['Ebook']);
    expect(getBookFormats({ formats: [], format: 'Audiobook' })).toEqual(['Audiolibro']);
    expect(getBookFormats({})).toEqual(['Físico']);
  });

  it('matchesBookFormats matches any owned format and supports "all"', () => {
    const multi = { format: 'Físico', formats: ['Físico', 'Ebook'] };
    expect(matchesBookFormats(multi, 'all')).toBe(true);
    expect(matchesBookFormats(multi, 'physical')).toBe(true);
    expect(matchesBookFormats(multi, 'ebook')).toBe(true);
    expect(matchesBookFormats(multi, 'audiobook')).toBe(false);
  });

  it('withAddedBookFormat appends without duplicates and keeps format synced to primary', () => {
    const legacyPhysical: Pick<Book, 'id' | 'format' | 'formats'> = { id: 'b1', format: 'Físico' };
    const withEbook = withAddedBookFormat(legacyPhysical, 'ebook');
    expect(withEbook.formats).toEqual(['Físico', 'Ebook']);
    expect(withEbook.format).toBe('Físico');

    const deduped = withAddedBookFormat(withEbook, 'digital');
    expect(deduped.formats).toEqual(['Físico', 'Ebook']);
  });
});
