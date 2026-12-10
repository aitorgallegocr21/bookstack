import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, vi } from 'vitest';
import {
  DEFAULT_EBOOK_READER_PREFERENCES,
  EbookReaderPreferences,
} from '../../../../core/models/app-preferences.model';
import { ComicZoomMode } from '../../models/reader.model';
import { EbookReaderViewportComponent } from './ebook-reader-viewport';

class MockFoliateRenderer extends HTMLElement {
  setStyles = vi.fn();
  destroy = vi.fn();
  getContents = vi.fn<() => Array<{ doc?: Document | null }>>(() => []);
}

function createMockFoliateViewProps() {
  return {
    isFixedLayout: false,
    book: {
      toc: [
        { label: 'Chapter 1', href: 'ch1.xhtml' },
        {
          label: 'Chapter 2',
          href: 'ch2.xhtml',
          subitems: [{ label: 'Section 2.1', href: 'ch2.xhtml#s1' }],
        },
      ],
      destroy: vi.fn(),
    },
    renderer: new MockFoliateRenderer(),
    open: vi.fn().mockResolvedValue(undefined),
    init: vi.fn().mockResolvedValue(undefined),
    close: vi.fn(),
    prev: vi.fn().mockResolvedValue(undefined),
    next: vi.fn().mockResolvedValue(undefined),
    goLeft: vi.fn().mockResolvedValue(undefined),
    goRight: vi.fn().mockResolvedValue(undefined),
    goTo: vi.fn().mockResolvedValue(undefined),
    goToFraction: vi.fn().mockResolvedValue(undefined),
    clearSearch: vi.fn(),
    async *search() {
      yield {
        label: 'Chapter 1',
        subitems: [{ cfi: 'epubcfi(/6/2!/4/2)', excerpt: 'matched excerpt' }],
      };
      yield 'done';
    },
  };
}

class MockFoliateView extends HTMLElement {
  isFixedLayout = false;
  book = createMockFoliateViewProps().book;
  renderer = new MockFoliateRenderer();
  open = vi.fn().mockResolvedValue(undefined);
  init = vi.fn().mockResolvedValue(undefined);
  close = vi.fn();
  prev = vi.fn().mockResolvedValue(undefined);
  next = vi.fn().mockResolvedValue(undefined);
  goLeft = vi.fn().mockResolvedValue(undefined);
  goRight = vi.fn().mockResolvedValue(undefined);
  goTo = vi.fn().mockResolvedValue(undefined);
  goToFraction = vi.fn().mockResolvedValue(undefined);
  clearSearch = vi.fn();
  search = createMockFoliateViewProps().search;
}

if (!customElements.get('foliate-renderer-mock')) {
  customElements.define('foliate-renderer-mock', MockFoliateRenderer);
}
if (!customElements.get('foliate-view')) {
  customElements.define('foliate-view', MockFoliateView);
}

vi.mock('foliate-js/view.js', () => ({
  View: MockFoliateView,
  makeBook: vi.fn(),
}));

@Component({
  standalone: true,
  imports: [EbookReaderViewportComponent],
  template: `
    <app-ebook-reader-viewport
      [file]="file()"
      [fileName]="fileName()"
      [comicZoom]="comicZoom()"
      [readerPreferences]="readerPreferences()"
    />
  `,
})
class TestHostComponent {
  readonly file = signal<File | Blob | null>(null);
  readonly fileName = signal('sample.epub');
  readonly comicZoom = signal<ComicZoomMode>('fit-page');
  readonly readerPreferences = signal<EbookReaderPreferences>({
    ...DEFAULT_EBOOK_READER_PREFERENCES,
  });
}

describe('EbookReaderViewportComponent', () => {
  beforeEach(async () => {
    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation(((
      tagName: string,
      options?: ElementCreationOptions
    ) => {
      const el = origCreateElement(tagName, options);
      if (tagName.toLowerCase() === 'foliate-view') {
        Object.assign(el, createMockFoliateViewProps());
      }
      return el;
    }) as typeof document.createElement);

    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should mount foliate-view, load TOC, and emit location on relocate', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    const host = fixture.componentInstance;
    host.file.set(new File(['epub-bytes'], 'sample.epub', { type: 'application/epub+zip' }));
    fixture.detectChanges();

    await vi.waitFor(() => {
      const viewportEl = fixture.debugElement.children[0]
        .componentInstance as EbookReaderViewportComponent;
      expect(viewportEl.isReady()).toBe(true);
    });

    const viewport = fixture.debugElement.children[0]
      .componentInstance as EbookReaderViewportComponent;
    const viewEl = fixture.nativeElement.querySelector('foliate-view') as MockFoliateView;

    expect(viewEl).toBeTruthy();
    expect(viewEl.open).toHaveBeenCalledTimes(1);
    expect(viewEl.init).toHaveBeenCalledWith({ showTextStart: true });
    expect(viewport.toc().length).toBe(2);
    expect(viewport.toc()[1].subitems?.[0].label).toBe('Section 2.1');

    viewEl.dispatchEvent(
      new CustomEvent('relocate', {
        detail: {
          fraction: 0.42,
          cfi: 'epubcfi(/6/4!/2)',
          tocItem: { label: 'Chapter 1', href: 'ch1.xhtml' },
        },
      })
    );

    expect(viewport.location()).toEqual({
      fraction: 0.42,
      cfi: 'epubcfi(/6/4!/2)',
      chapterLabel: 'Chapter 1',
      chapterHref: 'ch1.xhtml',
    });

    await viewport.next();
    await viewport.prev();
    await viewport.goToFraction(0.75);
    expect(viewEl.next).toHaveBeenCalledTimes(1);
    expect(viewEl.prev).toHaveBeenCalledTimes(1);
    expect(viewEl.goToFraction).toHaveBeenCalledWith(0.75);

    const results = await viewport.search('matched');
    expect(results).toEqual([
      { cfi: 'epubcfi(/6/2!/4/2)', excerpt: 'matched excerpt', chapterLabel: 'Chapter 1' },
    ]);

    fixture.destroy();
    expect(viewEl.close).toHaveBeenCalledTimes(1);
    expect(viewEl.book.destroy).toHaveBeenCalledTimes(1);
  });

  it('should wrap plain Blobs in a File preserving fileName and support style/zoom updates', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    const host = fixture.componentInstance;
    host.fileName.set('comic.cbz');
    host.file.set(new Blob(['cbz-bytes']));
    fixture.detectChanges();

    await vi.waitFor(() => {
      const viewportEl = fixture.debugElement.children[0]
        .componentInstance as EbookReaderViewportComponent;
      expect(viewportEl.isReady()).toBe(true);
    });

    const viewEl = fixture.nativeElement.querySelector('foliate-view') as MockFoliateView;

    const passedFile = viewEl.open.mock.calls[0][0] as File;
    expect(passedFile).toBeInstanceOf(File);
    expect(passedFile.name).toBe('comic.cbz');

    host.readerPreferences.update((prefs) => ({
      ...prefs,
      fontSizePx: 18,
      lineHeight: 1.6,
      marginPx: 24,
    }));
    fixture.detectChanges();
    expect(viewEl.renderer.setAttribute).toBeDefined();
    expect(viewEl.renderer.setStyles).toHaveBeenCalled();

    fixture.destroy();
  });

  it('enforces >= 24px vertical margin and handles outer host center tap', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    const host = fixture.componentInstance;
    host.fileName.set('novel.epub');
    host.file.set(new File(['epub-bytes'], 'novel.epub', { type: 'application/epub+zip' }));
    fixture.detectChanges();

    await vi.waitFor(() => {
      const viewportEl = fixture.debugElement.children[0]
        .componentInstance as EbookReaderViewportComponent;
      expect(viewportEl.isReady()).toBe(true);
    });

    const viewport = fixture.debugElement.children[0]
      .componentInstance as EbookReaderViewportComponent;
    const viewEl = fixture.nativeElement.querySelector('foliate-view') as MockFoliateView;

    const setAttrSpy = vi.spyOn(viewEl.renderer, 'setAttribute');
    host.readerPreferences.update((prefs) => ({
      ...prefs,
      fontSizePx: 18,
      lineHeight: 1.6,
      marginPx: 8,
    }));
    fixture.detectChanges();
    expect(setAttrSpy).toHaveBeenCalledWith('margin', '24px');

    let centerTapCount = 0;
    viewport.centerTapped.subscribe(() => {
      centerTapCount += 1;
    });

    const hostEl = fixture.nativeElement.querySelector(
      '[data-testid="reader-viewport-host"]'
    ) as HTMLElement;
    vi.spyOn(hostEl, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      right: 1000,
      bottom: 800,
      width: 1000,
      height: 800,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    hostEl.dispatchEvent(new MouseEvent('click', { clientX: 500, bubbles: true }));
    expect(centerTapCount).toBe(1);

    hostEl.dispatchEvent(new MouseEvent('click', { clientX: 100, bubbles: true }));
    expect(viewEl.prev).toHaveBeenCalledTimes(1);

    hostEl.dispatchEvent(new MouseEvent('click', { clientX: 900, bubbles: true }));
    expect(viewEl.next).toHaveBeenCalledTimes(1);

    fixture.destroy();
  });

  it('detaches renderer, iframes, and host children cleanly during teardownView', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    const host = fixture.componentInstance;
    host.fileName.set('novel.epub');
    host.file.set(new File(['epub-bytes'], 'novel.epub', { type: 'application/epub+zip' }));
    fixture.detectChanges();

    await vi.waitFor(() => {
      const viewportEl = fixture.debugElement.children[0]
        .componentInstance as EbookReaderViewportComponent;
      expect(viewportEl.isReady()).toBe(true);
    });

    const viewport = fixture.debugElement.children[0]
      .componentInstance as EbookReaderViewportComponent;
    const hostEl = fixture.nativeElement.querySelector(
      '[data-testid="reader-viewport-host"]'
    ) as HTMLElement;
    const viewEl = hostEl.querySelector('foliate-view') as MockFoliateView;
    const iframe = document.createElement('iframe');
    viewEl.appendChild(iframe);
    const rendererRemoveSpy = vi.spyOn(viewEl.renderer, 'remove');

    fixture.destroy();

    expect(viewEl.close).toHaveBeenCalledTimes(1);
    expect(viewEl.renderer.destroy).toHaveBeenCalledTimes(1);
    expect(rendererRemoveSpy).toHaveBeenCalledTimes(1);
    expect(viewEl.book.destroy).toHaveBeenCalledTimes(1);
    expect(iframe.src).toContain('about:blank');
    expect(hostEl.children.length).toBe(0);
    expect(viewport.isReady()).toBe(false);
  });

  it('applies styles once on ready and evicts detached chapter docCleanups on chapter change', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    const host = fixture.componentInstance;
    host.fileName.set('novel.epub');
    host.file.set(new File(['epub-bytes'], 'novel.epub', { type: 'application/epub+zip' }));
    fixture.detectChanges();

    await vi.waitFor(() => {
      const viewportEl = fixture.debugElement.children[0]
        .componentInstance as EbookReaderViewportComponent;
      expect(viewportEl.isReady()).toBe(true);
    });
    fixture.detectChanges();

    const viewEl = fixture.nativeElement.querySelector('foliate-view') as MockFoliateView;
    expect(viewEl.renderer.setStyles).toHaveBeenCalledTimes(1);

    const doc1 = document.implementation.createHTMLDocument('ch1');
    const doc2 = document.implementation.createHTMLDocument('ch2');
    const removeSpy1 = vi.spyOn(doc1, 'removeEventListener');

    viewEl.renderer.getContents.mockReturnValue([{ doc: doc1 }]);
    viewEl.dispatchEvent(new CustomEvent('load', { detail: { doc: doc1, index: 0 } }));

    viewEl.renderer.getContents.mockReturnValue([{ doc: doc2 }]);
    viewEl.dispatchEvent(new CustomEvent('load', { detail: { doc: doc2, index: 1 } }));

    expect(removeSpy1).toHaveBeenCalled();

    fixture.destroy();
  });
});
