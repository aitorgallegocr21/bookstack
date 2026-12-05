import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  LucideArrowLeft,
  LucideBookOpen,
  LucideChevronLeft,
  LucideChevronRight,
  LucideDynamicIcon,
  LucideMaximize2,
  LucideUpload,
} from '@lucide/angular';
import { map } from 'rxjs';
import { I18nService } from '../../../../core/i18n/i18n.service';
import {
  EbookAttachConfirmEvent,
  EbookAttachModalComponent,
} from '../../../books/components/ebook-attach-modal/ebook-attach-modal';
import { Book } from '../../../books/models/book.model';
import { BooksService } from '../../../books/services/books.service';
import { EbookStorageService } from '../../../books/services/ebook-storage.service';
import {
  applyEbookMetadataMergePlan,
  buildEbookAttachment,
} from '../../../books/utils/ebook-metadata-merge.utils';
import { EbookReaderViewportComponent } from '../../components/ebook-reader-viewport/ebook-reader-viewport';
import { ComicZoomMode, ReaderLoadError, ReaderLocationState } from '../../models/reader.model';

@Component({
  selector: 'app-reader-page',
  standalone: true,
  imports: [EbookReaderViewportComponent, EbookAttachModalComponent, LucideDynamicIcon],
  templateUrl: './reader-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block h-[100dvh] w-full overflow-hidden bg-canvas text-ink',
    '(document:keydown)': 'onKeyDown($event)',
  },
})
export class ReaderPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly booksService = inject(BooksService);
  private readonly ebookStorage = inject(EbookStorageService);
  protected readonly i18n = inject(I18nService);

  private readonly viewport = viewChild(EbookReaderViewportComponent);

  protected readonly ArrowLeft = LucideArrowLeft;
  protected readonly BookOpen = LucideBookOpen;
  protected readonly ChevronLeft = LucideChevronLeft;
  protected readonly ChevronRight = LucideChevronRight;
  protected readonly Maximize2 = LucideMaximize2;
  protected readonly Upload = LucideUpload;

  private readonly routeBookId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('id') ?? '' }
  );

  protected readonly isLoading = signal<boolean>(true);
  protected readonly book = signal<Book | null>(null);
  protected readonly ebookFile = signal<Blob | File | null>(null);
  protected readonly ebookFileName = signal<string>('book.epub');
  protected readonly errorState = signal<ReaderLoadError | null>(null);
  protected readonly location = signal<ReaderLocationState>({ fraction: 0 });
  protected readonly comicZoom = signal<ComicZoomMode>('fit-page');
  protected readonly isAttachModalOpen = signal<boolean>(false);
  protected readonly isAttaching = signal<boolean>(false);

  protected readonly progressPercent = computed<number>(() => {
    const frac = this.location().fraction;
    return Math.min(100, Math.max(0, Math.round(frac * 100)));
  });

  protected readonly isFixedLayout = computed<boolean>(() => {
    return this.viewport()?.isFixedLayout() ?? false;
  });

  protected readonly isViewportReady = computed<boolean>(() => {
    return this.viewport()?.isReady() ?? false;
  });

  private loadToken = 0;

  constructor() {
    effect(() => {
      const id = this.routeBookId();
      void this.loadReaderContext(id);
    });
  }

  protected async loadReaderContext(bookId: string): Promise<void> {
    const token = ++this.loadToken;
    this.isLoading.set(true);
    this.errorState.set(null);
    this.ebookFile.set(null);

    if (!bookId) {
      this.book.set(null);
      this.errorState.set({
        code: 'BOOK_NOT_FOUND',
        message: this.i18n.t().reader.errorBookNotFoundDesc,
      });
      this.isLoading.set(false);
      return;
    }

    try {
      const foundBook = await this.booksService.getById(bookId);
      if (token !== this.loadToken) {
        return;
      }

      if (!foundBook) {
        this.book.set(null);
        this.errorState.set({
          code: 'BOOK_NOT_FOUND',
          message: this.i18n.t().reader.errorBookNotFoundDesc,
        });
        this.isLoading.set(false);
        return;
      }

      this.book.set(foundBook);
      const record = await this.ebookStorage.getFile(bookId);
      if (token !== this.loadToken) {
        return;
      }

      if (!record?.blob) {
        this.errorState.set({
          code: 'FILE_MISSING',
          message: this.i18n.t().reader.errorFileMissingDesc,
        });
        this.isLoading.set(false);
        return;
      }

      this.ebookFileName.set(record.fileName || foundBook.ebook?.fileName || 'book.epub');
      this.ebookFile.set(record.blob);
    } catch (error: unknown) {
      if (token !== this.loadToken) {
        return;
      }
      this.errorState.set({
        code: 'RENDER_FAILED',
        message: error instanceof Error ? error.message : this.i18n.t().reader.errorLoadFailedDesc,
      });
    } finally {
      if (token === this.loadToken) {
        this.isLoading.set(false);
      }
    }
  }

  protected onViewportLocationChanged(nextLocation: ReaderLocationState): void {
    this.location.set(nextLocation);
  }

  protected onViewportLoadFailed(error: ReaderLoadError): void {
    this.errorState.set(error);
  }

  protected async goPrev(): Promise<void> {
    await this.viewport()?.prev();
  }

  protected async goNext(): Promise<void> {
    await this.viewport()?.next();
  }

  protected toggleComicZoom(): void {
    const next: ComicZoomMode = this.comicZoom() === 'fit-page' ? 'fit-width' : 'fit-page';
    this.comicZoom.set(next);
  }

  protected backToLibrary(): void {
    void this.router.navigate(['/books']);
  }

  protected retryLoad(): void {
    void this.loadReaderContext(this.routeBookId());
  }

  protected openAttachModal(): void {
    this.isAttachModalOpen.set(true);
  }

  protected closeAttachModal(): void {
    this.isAttachModalOpen.set(false);
  }

  protected async onEbookAttachConfirmed(event: EbookAttachConfirmEvent): Promise<void> {
    const currentBook = this.book();
    this.isAttachModalOpen.set(false);
    if (!currentBook) {
      return;
    }

    this.isAttaching.set(true);
    try {
      const now = new Date().toISOString();
      const { record, summary } = buildEbookAttachment(
        currentBook.id,
        event.file,
        event.extracted,
        now
      );
      await this.ebookStorage.saveFile(record);

      const merged = applyEbookMetadataMergePlan(
        currentBook,
        event.plan,
        event.selectedFields,
        event.extracted
      );

      await this.booksService.update(currentBook.id, {
        ...currentBook,
        ...merged,
        ebook: summary,
        updatedAt: now,
      });

      await this.loadReaderContext(currentBook.id);
    } finally {
      this.isAttaching.set(false);
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.isAttachModalOpen() || this.errorState()) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
    ) {
      return;
    }

    if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault();
      void this.goNext();
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault();
      void this.goPrev();
    }
  }
}
