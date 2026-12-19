import { describe, expect, it } from 'vitest';
import {
  buildLocationStateFromRelocate,
  classifyReaderLoadError,
  formatFoliateExcerpt,
  mapFoliateTocItems,
  mapSearchItemToMatches,
  normalizeEbookFile,
} from './foliate-view-helpers.utils';

describe('foliate-view-helpers.utils', () => {
  it('normalizes Blob into File with fallback name and preserves File instances', () => {
    const blob = new Blob(['data'], { type: 'application/epub+zip' });
    const wrapped = normalizeEbookFile(blob, '');
    expect(wrapped).toBeInstanceOf(File);
    expect(wrapped.name).toBe('book.epub');
    expect(wrapped.type).toBe('application/epub+zip');

    const existing = new File(['data'], 'novel.epub', { type: 'application/epub+zip' });
    expect(normalizeEbookFile(existing, 'other.epub')).toBe(existing);
  });

  it('clamps fraction and maps optional fields from relocate detail', () => {
    expect(
      buildLocationStateFromRelocate({
        fraction: 1.4,
        cfi: 'epubcfi(/6/2)',
        tocItem: { label: 'Chapter 1', href: 'ch1.xhtml' },
        pageItem: { label: '12' },
        section: { current: 2 },
      })
    ).toEqual({
      fraction: 1,
      cfi: 'epubcfi(/6/2)',
      chapterLabel: 'Chapter 1',
      chapterHref: 'ch1.xhtml',
      pageLabel: '12',
      sectionIndex: 2,
    });

    expect(buildLocationStateFromRelocate({ fraction: Number.NaN })).toEqual({ fraction: 0 });
  });

  it('maps TOC items recursively and filters entries without href', () => {
    const result = mapFoliateTocItems([
      { label: 'Missing href' },
      {
        label: ' Part 1 ',
        href: 'part1.xhtml',
        subitems: [{ label: '', href: 'ch1.xhtml' }],
      },
    ]);
    expect(result).toEqual([
      {
        label: 'Part 1',
        href: 'part1.xhtml',
        subitems: [{ label: 'ch1.xhtml', href: 'ch1.xhtml' }],
      },
    ]);
  });

  it('formats excerpts and maps search items', () => {
    expect(formatFoliateExcerpt('  hello  ')).toBe('hello');
    expect(formatFoliateExcerpt({ pre: 'a ', match: 'b', post: ' c' })).toBe('a b c');
    expect(
      mapSearchItemToMatches({
        label: 'Ch 1',
        subitems: [{ cfi: 'c1', excerpt: { pre: 'x', match: 'y', post: 'z' } }],
      })
    ).toEqual([{ cfi: 'c1', excerpt: 'xyz', chapterLabel: 'Ch 1' }]);
  });

  it('classifies reader load errors accurately', () => {
    expect(classifyReaderLoadError(new Error('Book is DRM protected')).code).toBe('DRM_PROTECTED');
    expect(classifyReaderLoadError(new Error('Unsupported container')).code).toBe(
      'UNSUPPORTED_FORMAT'
    );
    expect(classifyReaderLoadError('boom')).toEqual({
      code: 'RENDER_FAILED',
      message: 'Failed to render eBook.',
    });
  });
});
