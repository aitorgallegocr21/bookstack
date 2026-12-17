import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideAlertCircle,
  LucideBookOpen,
  LucideCheckCircle2,
  LucideChevronDown,
  LucideDynamicIcon,
  LucideLoader2,
  LucideScanBarcode,
  LucideSearch,
  LucideSparkles,
} from '../../../../../core/icons/lucide-icons';
import { I18nService } from '../../../../../core/i18n/i18n.service';
import { AppPreferencesService } from '../../../../../core/services/app-preferences.service';
import { NetworkStatusService } from '../../../../../core/services/network-status.service';
import {
  BookMetadataApplyMode,
  BookMetadataCandidate,
  DuplicateLibraryMatch,
  MetadataLookupMode,
  MetadataProviderSource,
} from '../../../models/book-metadata.model';
import { BookMetadataError, BookMetadataService } from '../../../services/book-metadata.service';

@Component({
  selector: 'app-book-metadata-lookup',
  imports: [LucideDynamicIcon, RouterLink],
  templateUrl: './book-metadata-lookup.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class BookMetadataLookupComponent {
  private readonly i18n = inject(I18nService);
  private readonly appPreferences = inject(AppPreferencesService);
  private readonly networkStatus = inject(NetworkStatusService);
  private readonly bookMetadataService = inject(BookMetadataService);
  private readonly destroyRef = inject(DestroyRef);

  private activeSearchController: AbortController | null = null;
  private searchSequence = 0;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.cancelActiveSearch();
    });
  }

  readonly offlineMode = this.appPreferences.offlineMode;
  readonly isBrowserOffline = this.networkStatus.isOffline;

  readonly mode = input<'create' | 'edit'>('create');
  readonly currentBookId = input<string | undefined>(undefined);
  readonly currentIsbn = input<string>('');
  readonly currentTitle = input<string>('');
  readonly currentAuthor = input<string>('');

  readonly scanRequested = output<void>();
  readonly candidateApplied = output<{
    candidate: BookMetadataCandidate;
    applyMode: BookMetadataApplyMode;
  }>();
  readonly reconsiderDuplicateRequested = output<string>();

  readonly t = this.i18n.t;

  readonly isExpanded = signal(false);
  readonly activeTab = signal<MetadataLookupMode>('search');
  readonly searchQuery = signal('');
  readonly isSearching = signal(false);
  readonly isEnrichingSources = signal(false);
  readonly completedSourcesCount = signal(0);
  readonly totalSourcesCount = signal(0);
  readonly isOptimizingCover = signal(false);
  readonly hasSearched = signal(false);
  readonly results = signal<BookMetadataCandidate[]>([]);
  readonly appliedCandidate = signal<BookMetadataCandidate | null>(null);
  readonly errorMessage = signal<string | null>(null);

  readonly ScanIcon = LucideScanBarcode;
  readonly SearchIcon = LucideSearch;
  readonly ChevronDownIcon = LucideChevronDown;
  readonly BookOpenIcon = LucideBookOpen;
  readonly AlertCircleIcon = LucideAlertCircle;
  readonly CheckCircleIcon = LucideCheckCircle2;
  readonly LoaderIcon = LucideLoader2;
  readonly SparklesIcon = LucideSparkles;

  readonly duplicateMatch = computed<DuplicateLibraryMatch | null>(() => {
    const candidate = this.appliedCandidate() ?? this.results()[0] ?? null;
    const isbn = candidate?.isbn || this.currentIsbn();
    const title = candidate?.title || this.currentTitle();
    const author = candidate?.author || this.currentAuthor();

    if (!isbn.trim() && (!title.trim() || !author.trim())) {
      return null;
    }

    return this.bookMetadataService.findDuplicateInLibrary(
      { isbn, title, author },
      this.currentBookId()
    );
  });

  openTab(tab: MetadataLookupMode): void {
    if (tab === 'scan') {
      this.errorMessage.set(null);
      this.scanRequested.emit();
      return;
    }
    if (this.isExpanded() && this.activeTab() === tab) {
      this.cancelActiveSearch();
      this.isExpanded.set(false);
      return;
    }
    this.activeTab.set(tab);
    this.isExpanded.set(true);
    this.errorMessage.set(null);
  }

  toggleExpanded(): void {
    const nextExpanded = !this.isExpanded();
    if (!nextExpanded) {
      this.cancelActiveSearch();
    }
    this.isExpanded.set(nextExpanded);
    this.errorMessage.set(null);
  }

  onScannerClosed(): void {
    this.activeTab.set('search');
    this.isExpanded.set(false);
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchQuery.set(target.value);
    if (this.errorMessage()) {
      this.errorMessage.set(null);
    }
  }

  async onSearchSubmit(event?: Event): Promise<void> {
    event?.preventDefault();
    if (this.offlineMode()) {
      this.errorMessage.set(this.t().bookForm.lookup.offlineModeBlockedError);
      return;
    }
    const query = this.searchQuery().trim();
    if (query.length < 2) {
      this.errorMessage.set(this.t().bookForm.lookup.searchEmptyHint);
      return;
    }

    this.cancelActiveSearch();
    const controller = new AbortController();
    this.activeSearchController = controller;
    const sequence = this.searchSequence;
    const { signal } = controller;

    this.isExpanded.set(true);
    this.activeTab.set('search');
    this.errorMessage.set(null);
    this.appliedCandidate.set(null);
    this.results.set([]);
    this.completedSourcesCount.set(0);
    this.totalSourcesCount.set(0);
    this.isEnrichingSources.set(false);
    this.isSearching.set(true);
    this.hasSearched.set(false);

    try {
      const candidates = await this.bookMetadataService.searchByQuery(query, undefined, {
        signal,
        onProgress: (progress) => {
          if (sequence !== this.searchSequence || signal.aborted) {
            return;
          }
          this.completedSourcesCount.set(progress.completedProviders);
          this.totalSourcesCount.set(progress.totalProviders);
          if (progress.candidates.length > 0) {
            this.results.set(progress.candidates.slice(0, 8));
            this.hasSearched.set(true);
            this.isSearching.set(false);
            this.isEnrichingSources.set(!progress.isFinal);
          } else if (progress.isFinal) {
            this.results.set([]);
            this.hasSearched.set(true);
            this.isSearching.set(false);
            this.isEnrichingSources.set(false);
          }
        },
      });
      if (sequence !== this.searchSequence || signal.aborted) {
        return;
      }
      this.results.set(candidates.slice(0, 8));
      this.hasSearched.set(true);
      this.isEnrichingSources.set(false);
    } catch (error) {
      if (
        sequence !== this.searchSequence ||
        signal.aborted ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        return;
      }
      this.results.set([]);
      this.hasSearched.set(true);
      this.isEnrichingSources.set(false);
      this.errorMessage.set(this.resolveLookupErrorMessage(error));
    } finally {
      if (sequence === this.searchSequence) {
        if (this.activeSearchController === controller) {
          this.activeSearchController = null;
        }
        this.isSearching.set(false);
        this.isEnrichingSources.set(false);
      }
    }
  }

  async onIsbnScanned(rawIsbn: string): Promise<void> {
    this.activeTab.set('search');
    this.isExpanded.set(true);
    await this.executeDirectIsbnLookup(rawIsbn, true);
  }

  async triggerIsbnLookup(rawIsbn: string): Promise<void> {
    this.isExpanded.set(true);
    this.activeTab.set('search');
    await this.executeDirectIsbnLookup(rawIsbn, false);
  }

  async triggerQueryLookup(rawQuery: string): Promise<void> {
    this.isExpanded.set(true);
    this.activeTab.set('search');
    this.searchQuery.set(rawQuery.trim());
    await this.onSearchSubmit();
  }

  async applyCandidate(
    candidate: BookMetadataCandidate,
    applyMode: BookMetadataApplyMode
  ): Promise<void> {
    const enriched = await this.bookMetadataService.enrichCandidateOnApply(candidate);
    const resolved = await this.resolveCandidateCover(enriched);
    this.results.update((items) =>
      items.map((item) => (item.id === resolved.id ? resolved : item))
    );
    this.appliedCandidate.set(resolved);
    this.candidateApplied.emit({ candidate: resolved, applyMode });
  }

  getSourceLabel(source: MetadataProviderSource): string {
    return this.t().bookForm.lookup.sources[source];
  }

  getCandidateSourceDisplay(candidate: BookMetadataCandidate): string {
    const baseLabel = this.getSourceLabel(candidate.source);
    if (candidate.source === 'merged' && candidate.sources?.length) {
      const contributors = candidate.sources.map((src) => this.getSourceLabel(src)).join(' + ');
      return `${baseLabel} (${contributors})`;
    }
    return baseLabel;
  }

  private async executeDirectIsbnLookup(
    rawIsbn: string,
    autoApplyInCreate: boolean
  ): Promise<void> {
    const trimmed = rawIsbn.trim();
    this.searchQuery.set(trimmed);
    this.errorMessage.set(null);
    this.appliedCandidate.set(null);

    if (this.offlineMode()) {
      this.errorMessage.set(this.t().bookForm.lookup.offlineModeBlockedError);
      return;
    }

    if (!trimmed) {
      this.errorMessage.set(this.t().bookForm.lookup.searchEmptyHint);
      return;
    }

    this.cancelActiveSearch();
    const controller = new AbortController();
    this.activeSearchController = controller;
    const sequence = this.searchSequence;
    const { signal } = controller;

    this.isSearching.set(true);
    this.hasSearched.set(false);

    try {
      const candidate = await this.bookMetadataService.lookupByIsbn(trimmed, signal);
      if (sequence !== this.searchSequence || signal.aborted) {
        return;
      }
      if (!candidate) {
        this.results.set([]);
        this.hasSearched.set(true);
        return;
      }

      const resolved = await this.resolveCandidateCover(candidate);
      if (sequence !== this.searchSequence || signal.aborted) {
        return;
      }
      this.results.set([resolved]);
      this.hasSearched.set(true);

      if (autoApplyInCreate && this.mode() === 'create') {
        this.appliedCandidate.set(resolved);
        this.candidateApplied.emit({
          candidate: resolved,
          applyMode: 'overwrite-public',
        });
      }
    } catch (error) {
      if (
        sequence !== this.searchSequence ||
        signal.aborted ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        return;
      }
      this.results.set([]);
      this.hasSearched.set(true);
      this.errorMessage.set(this.resolveLookupErrorMessage(error));
    } finally {
      if (sequence === this.searchSequence) {
        if (this.activeSearchController === controller) {
          this.activeSearchController = null;
        }
        this.isSearching.set(false);
      }
    }
  }

  private cancelActiveSearch(): void {
    this.searchSequence += 1;
    if (this.activeSearchController) {
      this.activeSearchController.abort();
      this.activeSearchController = null;
    }
    this.isSearching.set(false);
    this.isEnrichingSources.set(false);
  }

  private async resolveCandidateCover(
    candidate: BookMetadataCandidate
  ): Promise<BookMetadataCandidate> {
    if (!candidate.coverUrl) {
      return candidate;
    }

    this.isOptimizingCover.set(true);
    try {
      const optimizedCover = await this.bookMetadataService.resolveLocalCover(candidate.coverUrl);
      return {
        ...candidate,
        coverUrl: optimizedCover || candidate.coverUrl,
      };
    } catch {
      return candidate;
    } finally {
      this.isOptimizingCover.set(false);
    }
  }

  private resolveLookupErrorMessage(error: unknown): string {
    if (error instanceof BookMetadataError && error.code === 'OFFLINE_MODE') {
      return this.t().bookForm.lookup.offlineModeBlockedError;
    }
    if (error instanceof BookMetadataError && error.code === 'INVALID_ISBN') {
      return this.t().bookForm.lookup.invalidBarcodeError;
    }
    return this.t().bookForm.lookup.networkError;
  }
}
