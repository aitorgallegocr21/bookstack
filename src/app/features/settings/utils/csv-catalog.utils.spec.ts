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

  it('round-trips synopsis separately from notes and neutralizes formula injection', () => {
    const csv = serializeBooksToCsv([
      {
        ...baseBook,
        synopsis: '=SUM(A1:A2) A desert planet chronicle.',
        notes: 'Personal note',
      },
    ]);
    expect(csv).toContain("'=SUM(A1:A2) A desert planet chronicle.");

    const parsed = parseCsvCatalog(csv);
    expect(parsed.invalidBooksCount).toBe(0);
    expect(parsed.validBooks[0].synopsis).toBe('=SUM(A1:A2) A desert planet chronicle.');
    expect(parsed.validBooks[0].notes).toBe('Personal note');

    const aliasCsv = [
      'id,title,author,status,totalPages,currentPage,description',
      'b-alias,Hyperion,Dan Simmons,pending,482,0,Pilgrims travel to Hyperion.',
    ].join('\n');
    const aliasParsed = parseCsvCatalog(aliasCsv);
    expect(aliasParsed.validBooks[0].synopsis).toBe('Pilgrims travel to Hyperion.');
  });

  it('round-trips discarded status, formula-sanitized discardReason, and Spanish descartado alias', () => {
    const csv = serializeBooksToCsv([
      {
        ...baseBook,
        id: 'b-discarded',
        status: 'discarded',
        currentPage: 0,
        discardReason: '=HYPERLINK("http://bad") Discontinued saga',
      },
    ]);
    expect(csv).toContain('"\'=HYPERLINK(""http://bad"") Discontinued saga"');

    const parsed = parseCsvCatalog(csv);
    expect(parsed.invalidBooksCount).toBe(0);
    expect(parsed.validBooks).toHaveLength(1);
    expect(parsed.validBooks[0].status).toBe('discarded');
    expect(parsed.validBooks[0].discardReason).toBe('=HYPERLINK("http://bad") Discontinued saga');

    const aliasCsv = [
      'id,title,author,status,totalPages,currentPage,discardReason',
      'b-es,Libro 2,Autora,descartado,300,0,Saga no continuada',
    ].join('\n');
    const aliasParsed = parseCsvCatalog(aliasCsv);
    expect(aliasParsed.invalidBooksCount).toBe(0);
    expect(aliasParsed.validBooks[0].status).toBe('discarded');
    expect(aliasParsed.validBooks[0].discardReason).toBe('Saga no continuada');
  });
});
