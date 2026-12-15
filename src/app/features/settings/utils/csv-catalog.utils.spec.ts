import { describe, expect, it } from 'vitest';
import { Book } from '@domain/books/models/book.model';
import { parseCsvCatalog, serializeBooksToCsv } from './csv-catalog.utils';

const baseBook: Book = {
  id: 'b-1',
  title: 'Dune',
  author: 'Frank Herbert',
  status: 'completed',
  totalPages: 600,
  currentPage: 600,
  format: 'Físico',
  formats: ['Físico', 'Ebook'],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('csv-catalog.utils multi-format round-trip', () => {
  it('exports multi-format books joined with " | " and imports them back into formats[]', () => {
    const csv = serializeBooksToCsv([baseBook]);
    expect(csv).toContain('Físico | Ebook');

    const parsed = parseCsvCatalog(csv);
    expect(parsed.invalidBooksCount).toBe(0);
    expect(parsed.validBooks).toHaveLength(1);
    expect(parsed.validBooks[0].formats).toEqual(['Físico', 'Ebook']);
    expect(parsed.validBooks[0].format).toBe('Físico');
  });

  it('parses legacy single-format and semicolon/comma-separated format columns', () => {
    const csv = [
      'id,title,author,status,totalPages,currentPage,format',
      'b-legacy,El Hobbit,Tolkien,completed,310,310,physical',
      'b-multi,Fundación,Asimov,reading,255,50,Físico;ebook',
    ].join('\n');

    const parsed = parseCsvCatalog(csv);
    expect(parsed.invalidBooksCount).toBe(0);
    expect(parsed.validBooks[0].formats).toEqual(['Físico']);
    expect(parsed.validBooks[0].format).toBe('Físico');
    expect(parsed.validBooks[1].formats).toEqual(['Físico', 'Ebook']);
    expect(parsed.validBooks[1].format).toBe('Físico');
  });
});
