import { convertToParamMap } from '@angular/router';
import { describe, expect, it } from 'vitest';
import type { Book } from '@domain/books/models/book.model';
import {
  computePublicationYearBounds,
  parseCatalogQueryParams,
  removeShelfFromSelection,
  renameShelfInSelection,
  toggleIdInReadonlySet,
} from './books-shelf-filter.utils';

describe('books-shelf-filter.utils', () => {
  it('parses catalog query params safely', () => {
    const parsed = parseCatalogQueryParams(
      convertToParamMap({
        genre: 'Sci-Fi',
        shelf: 'TBR',
        q: ' dune ',
        status: 'invalid',
        action: 'import-ebook',
      })
    );
    expect(parsed).toEqual({
      genre: 'Sci-Fi',
      shelf: 'TBR',
      hasQuery: true,
      query: 'dune',
      hasStatus: true,
      status: 'all',
      action: 'import-ebook',
    });
  });

  it('renames and removes shelves with case-insensitive deduplication', () => {
    expect(renameShelfInSelection(['Sci-Fi', 'Fav'], 'sci-fi', 'Fav')).toEqual(['Fav']);
    expect(renameShelfInSelection(['Other'], 'sci-fi', 'Fav')).toBeNull();
    expect(removeShelfFromSelection(['Sci-Fi', 'Fav'], 'SCI-FI')).toEqual(['Fav']);
    expect(removeShelfFromSelection(['Other'], 'sci-fi')).toBeNull();
  });

  it('computes publication year bounds and toggles IDs cleanly', () => {
    const books = [
      { publicationYear: 1995 },
      { publicationYear: 2024 },
      { publicationYear: undefined },
    ] as Book[];
    expect(computePublicationYearBounds(books)).toEqual({ min: 1995, max: 2024 });

    const added = toggleIdInReadonlySet(new Set(['a']), 'b');
    expect(Array.from(added)).toEqual(['a', 'b']);
    expect(Array.from(toggleIdInReadonlySet(added, 'a'))).toEqual(['b']);
  });
});
