import { describe, expect, it } from 'vitest';
import { Book } from '@domain/books/models/book.model';
import { parseCsvCatalog } from './csv-catalog.utils';
import {
  detectExternalCsvPreset,
  exportBooksToGoodreadsCsv,
  stripExcelIsbnWrapper,
} from './csv-external-presets.utils';
import { analyzeImportFileContent } from './backup-merge.utils';

describe('csv-external-presets.utils', () => {
  describe('stripExcelIsbnWrapper', () => {
    it('strips Excel formula wrappers like ="978..." and ="" cleanly', () => {
      expect(stripExcelIsbnWrapper('="9780441172719"')).toBe('9780441172719');
      expect(stripExcelIsbnWrapper('=""')).toBe('');
      expect(stripExcelIsbnWrapper('  "0441172717"  ')).toBe('0441172717');
      expect(stripExcelIsbnWrapper('978-84-450-7140-3')).toBe('978-84-450-7140-3');
    });
  });

  describe('detectExternalCsvPreset', () => {
    it('detects Goodreads, StoryGraph, and Calibre headers accurately', () => {
      const goodreadsHeaders = new Map([
        ['book id', 0],
        ['title', 1],
        ['author', 2],
        ['my rating', 3],
        ['exclusive shelf', 4],
      ]);
      expect(detectExternalCsvPreset(goodreadsHeaders)).toBe('goodreads');

      const storygraphHeaders = new Map([
        ['title', 0],
        ['authors', 1],
        ['read status', 2],
        ['star rating', 3],
      ]);
      expect(detectExternalCsvPreset(storygraphHeaders)).toBe('storygraph');

      const calibreHeaders = new Map([
        ['title', 0],
        ['authors', 1],
        ['author_sort', 2],
        ['uuid', 3],
      ]);
      expect(detectExternalCsvPreset(calibreHeaders)).toBe('calibre');

      const bookstackHeaders = new Map([
        ['id', 0],
        ['title', 1],
        ['author', 2],
        ['status', 3],
      ]);
      expect(detectExternalCsvPreset(bookstackHeaders)).toBeUndefined();
    });
  });

  describe('Goodreads CSV import', () => {
    it('imports Goodreads rows with ISBN wrappers, shelves, ratings, dates, and review notes', () => {
      const goodreadsCsv = [
        'Book Id,Title,Author,Additional Authors,ISBN,ISBN13,My Rating,Publisher,Binding,Number of Pages,Year Published,Date Read,Date Added,Bookshelves,Exclusive Shelf,My Review,Private Notes',
        '234225,Dune,Frank Herbert,,="0441172717",="9780441172719",5,Ace Books,Paperback,688,1965,2026/02/18,2026/01/05,"sci-fi, classic, read",read,"A timeless desert masterpiece.","Gift edition"',
        '999001,Project Hail Mary,Andy Weir,,="",="",0,Ballantine,Kindle Edition,496,2021,,2026/03/01,sci-fi,currently-reading,,',
      ].join('\n');

      const parsed = parseCsvCatalog(goodreadsCsv);
      expect(parsed.detectedSourcePreset).toBe('goodreads');
      expect(parsed.invalidBooksCount).toBe(0);
      expect(parsed.validBooks).toHaveLength(2);

      const dune = parsed.validBooks[0];
      expect(dune.title).toBe('Dune');
      expect(dune.author).toBe('Frank Herbert');
      expect(dune.isbn).toBe('9780441172719');
      expect(dune.rating).toBe(10);
      expect(dune.status).toBe('completed');
      expect(dune.totalPages).toBe(688);
      expect(dune.currentPage).toBe(688);
      expect(dune.format).toBe('Físico');
      expect(dune.publicationYear).toBe(1965);
      expect(dune.endDate).toBe('2026-02-18');
      expect(dune.genre).toEqual(['sci-fi', 'classic']);
      expect(dune.notes).toBe('A timeless desert masterpiece.\n\nGift edition');

      const hailMary = parsed.validBooks[1];
      expect(hailMary.status).toBe('reading');
      expect(hailMary.currentPage).toBe(0);
      expect(hailMary.rating).toBeUndefined();
      expect(hailMary.isbn).toBeUndefined();
      expect(hailMary.format).toBe('Ebook');
    });
  });

  describe('The StoryGraph CSV import', () => {
    it('imports StoryGraph rows with quarter-star ratings, formats, and read status', () => {
      const storygraphCsv = [
        'Title,Authors,Format,ISBN/UID,Read Status,Date Added,Last Date Read,Star Rating,Moods,Tags,Review,Number of Pages',
        'Piranesi,Susanna Clarke,Paperback,9781635575637,read,2026/01/10,2026/01/20,4.5,"mysterious, atmospheric",fantasy,"Labyrinthine beauty.",245',
        'The Name of the Wind,Patrick Rothfuss,Audio,,did-not-finish,2026/02/01,,0,,,Stopped midway.,662',
      ].join('\n');

      const parsed = parseCsvCatalog(storygraphCsv);
      expect(parsed.detectedSourcePreset).toBe('storygraph');
      expect(parsed.invalidBooksCount).toBe(0);
      expect(parsed.validBooks).toHaveLength(2);

      expect(parsed.validBooks[0].title).toBe('Piranesi');
      expect(parsed.validBooks[0].author).toBe('Susanna Clarke');
      expect(parsed.validBooks[0].status).toBe('completed');
      expect(parsed.validBooks[0].rating).toBe(9);
      expect(parsed.validBooks[0].format).toBe('Físico');
      expect(parsed.validBooks[0].endDate).toBe('2026-01-20');
      expect(parsed.validBooks[0].notes).toBe('Labyrinthine beauty.');

      expect(parsed.validBooks[1].status).toBe('abandoned');
      expect(parsed.validBooks[1].format).toBe('Audiolibro');
      expect(parsed.validBooks[1].rating).toBeUndefined();
    });
  });

  describe('Calibre CSV import', () => {
    it('imports Calibre rows with series, series_index, identifiers ISBN, and HTML-stripped comments', () => {
      const calibreCsv = [
        'title,authors,author_sort,series,series_index,tags,comments,publisher,pubdate,isbn,identifiers,rating,formats,#pages,timestamp,uuid',
        '"The Way of Kings","Brandon Sanderson","Sanderson, Brandon","The Stormlight Archive",1.0,"Epic Fantasy, High Fantasy","<p>Roshar is a world of stone and storms.</p><br/>A classic.",Tor Books,2010-08-31T00:00:00+00:00,,"isbn:9780765326355,goodreads:7235533",9,"EPUB, MOBI",1007,2026-01-01T12:00:00+00:00,calibre-uuid-1',
      ].join('\n');

      const parsed = parseCsvCatalog(calibreCsv);
      expect(parsed.detectedSourcePreset).toBe('calibre');
      expect(parsed.invalidBooksCount).toBe(0);
      expect(parsed.validBooks).toHaveLength(1);

      const book = parsed.validBooks[0];
      expect(book.title).toBe('The Way of Kings');
      expect(book.author).toBe('Brandon Sanderson');
      expect(book.series?.name).toBe('The Stormlight Archive');
      expect(book.series?.volumeNumber).toBe(1);
      expect(book.isbn).toBe('9780765326355');
      expect(book.publicationYear).toBe(2010);
      expect(book.rating).toBe(9);
      expect(book.formats).toEqual(['Ebook']);
      expect(book.totalPages).toBe(1007);
      expect(book.synopsis).toBe('Roshar is a world of stone and storms.\n\nA classic.');
    });
  });

  describe('Goodreads CSV export', () => {
    it('exports books to Goodreads CSV format with formula injection protection and round-trip compatibility', () => {
      const books: Book[] = [
        {
          id: 'b-gr-1',
          title: 'Dune',
          author: 'Frank Herbert',
          status: 'completed',
          totalPages: 600,
          currentPage: 600,
          format: 'Ebook',
          formats: ['Ebook'],
          rating: 9,
          isbn: '9780441172719',
          publisher: 'Ace',
          publicationYear: 1965,
          endDate: '2026-03-10',
          genre: ['Sci-Fi', 'Classic'],
          notes: '=HYPERLINK("http://evil.example") Great book',
          createdAt: '2026-01-05T00:00:00.000Z',
          updatedAt: '2026-03-10T00:00:00.000Z',
        },
      ];

      const csv = exportBooksToGoodreadsCsv(books);
      expect(csv).toContain('Exclusive Shelf');
      expect(csv).toContain('"\'=HYPERLINK(""http://evil.example"") Great book"');
      expect(csv).toContain('Kindle Edition');
      expect(csv).toContain('2026/03/10');

      const reimported = parseCsvCatalog(csv);
      expect(reimported.detectedSourcePreset).toBe('goodreads');
      expect(reimported.invalidBooksCount).toBe(0);
      expect(reimported.validBooks).toHaveLength(1);
      expect(reimported.validBooks[0].title).toBe('Dune');
      expect(reimported.validBooks[0].status).toBe('completed');
      expect(reimported.validBooks[0].rating).toBe(10);
      expect(reimported.validBooks[0].notes).toBe('=HYPERLINK("http://evil.example") Great book');
    });

    it('propagates detectedSourcePreset through analyzeImportFileContent', () => {
      const csv = [
        'Book Id,Title,Author,My Rating,Exclusive Shelf',
        '1,Foundation,Isaac Asimov,5,read',
      ].join('\n');

      const preview = analyzeImportFileContent('goodreads_library_export.csv', csv, []);
      expect(preview.format).toBe('csv');
      expect(preview.detectedSourcePreset).toBe('goodreads');
      expect(preview.validBooks).toHaveLength(1);
    });

    it('exports custom shelves into Goodreads Bookshelves, reflects readHistory in Read Count, and restores shelves on reimport', () => {
      const books: Book[] = [
        {
          id: 'book-shelves-reread',
          title: 'The Hobbit',
          author: 'J.R.R. Tolkien',
          status: 'completed',
          totalPages: 310,
          currentPage: 310,
          genre: ['Fantasy'],
          shelves: ['Favorites', 'Winter-2026'],
          readHistory: [
            {
              id: 'read-1',
              startDate: '2020-01-01',
              finishDate: '2020-01-15',
              rating: 9,
            },
          ],
          createdAt: '2020-01-01T00:00:00.000Z',
          updatedAt: '2026-01-10T00:00:00.000Z',
        },
      ];

      const csv = exportBooksToGoodreadsCsv(books);
      expect(csv).toContain('Favorites, Winter-2026, Fantasy');
      expect(csv.endsWith(',2')).toBe(true);

      const reimported = parseCsvCatalog(csv);
      expect(reimported.invalidBooksCount).toBe(0);
      expect(reimported.validBooks[0].shelves).toEqual(['Favorites', 'Winter-2026', 'Fantasy']);
    });
  });
});
