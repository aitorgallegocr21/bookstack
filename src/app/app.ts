import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { BottomNavComponent } from './core/components/bottom-nav/bottom-nav';
import { CommandPaletteComponent } from './core/components/command-palette/command-palette';
import { ConfirmDialogComponent } from './core/components/confirm-dialog/confirm-dialog';
import { SidebarComponent } from './core/components/sidebar/sidebar';
import { LucideDynamicIcon, LucideRefreshCw, LucideX } from './core/icons/lucide-icons';
import { I18nService } from './core/i18n/i18n.service';
import { ConfirmDialogService } from './core/services/confirm-dialog.service';
import { DockPositionService } from './core/services/dock-position.service';
import { KeyboardShortcutsService } from './core/services/keyboard-shortcuts.service';
import { PwaLifecycleService } from './core/services/pwa-lifecycle.service';
import { UiStateService } from './core/services/ui-state.service';
import { getSnapPreviewRect } from './core/utils/dock-snap.utils';
import { BookCreateModalComponent } from '@features/books/components/modals/book-create-modal/book-create-modal';
import { BooksService } from '@domain/books/services/books.service';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    SidebarComponent,
    BottomNavComponent,
    BookCreateModalComponent,
    CommandPaletteComponent,
    ConfirmDialogComponent,
    LucideDynamicIcon,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  protected readonly booksService = inject(BooksService);
  protected readonly confirmDialog = inject(ConfirmDialogService);
  protected readonly uiState = inject(UiStateService);
  protected readonly dockPosition = inject(DockPositionService);
  protected readonly keyboardShortcuts = inject(KeyboardShortcutsService);
  protected readonly pwaLifecycle = inject(PwaLifecycleService);
  protected readonly i18n = inject(I18nService);
  protected readonly RefreshCwIcon = LucideRefreshCw;
  protected readonly CloseIcon = LucideX;
  protected readonly isFallbackTransitionActive = signal(false);
  protected readonly isReaderRoute = signal(this.isReaderUrl(this.router.url));
  private fallbackRafId: number | null = null;

  constructor() {
    effect(() => {
      const launchedFile = this.pwaLifecycle.pendingLaunchEbookFile();
      if (!launchedFile) {
        return;
      }

      untracked(() => {
        if (!this.booksService.isCreateModalOpen()) {
          this.booksService.openCreateModal({ openEbookImport: true });
        }
      });
    });

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((event) => {
        this.isReaderRoute.set(this.isReaderUrl(event.urlAfterRedirects));
      });

    this.destroyRef.onDestroy(() => {
      if (this.fallbackRafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this.fallbackRafId);
      }
    });
  }

  private isReaderUrl(url: string): boolean {
    return url === '/reader' || url.startsWith('/reader/');
  }

  protected onRouteActivate(): void {
    if (typeof document !== 'undefined' && typeof document.startViewTransition === 'function') {
      return;
    }

    this.isFallbackTransitionActive.set(false);
    if (this.fallbackRafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.fallbackRafId);
    }

    if (typeof requestAnimationFrame === 'function') {
      this.fallbackRafId = requestAnimationFrame(() => {
        this.isFallbackTransitionActive.set(true);
        this.fallbackRafId = null;
      });
    } else {
      this.isFallbackTransitionActive.set(true);
    }
  }

  protected readonly snapPreviewRect = computed(() => {
    const pos = this.dockPosition.snapPreviewPosition();
    return pos ? getSnapPreviewRect(pos, this.uiState.isSidebarCollapsed()) : null;
  });

  protected readonly mainOffsetClasses = computed(() => {
    const enterClass = this.isFallbackTransitionActive() ? ' page-enter' : '';
    if (this.isReaderRoute()) {
      return enterClass.trim();
    }

    const mobileClass = this.dockPosition.mobilePosition() === 'top' ? 'pt-24 pb-6' : 'pt-4 pb-24';

    switch (this.dockPosition.desktopPosition()) {
      case 'left':
        return `${mobileClass} md:ml-[var(--sidebar-width)] md:mr-0 md:pt-4 md:pb-6${enterClass}`;
      case 'right':
        return `${mobileClass} md:mr-[var(--sidebar-width)] md:ml-0 md:pt-4 md:pb-6${enterClass}`;
      case 'top':
        return `${mobileClass} md:ml-0 md:mr-0 md:pt-24 md:pb-6${enterClass}`;
      case 'bottom':
        return `${mobileClass} md:ml-0 md:mr-0 md:pt-4 md:pb-24${enterClass}`;
    }
  });
}
