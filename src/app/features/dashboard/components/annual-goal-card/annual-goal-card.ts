import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { AnnualProgress, ReadingGoals } from '@domain/books/models/book.model';
import {
  AnnualGoalEditorModalComponent,
  AnnualGoalSavePayload,
  parseGoalInteger,
} from '@shared/components/annual-goal-editor-modal/annual-goal-editor-modal';

export { parseGoalInteger };

@Component({
  selector: 'app-annual-goal-card',
  standalone: true,
  imports: [AnnualGoalEditorModalComponent],
  templateUrl: './annual-goal-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block h-full w-full',
  },
})
export class AnnualGoalCardComponent {
  protected readonly i18n = inject(I18nService);

  readonly goals = input.required<ReadingGoals>();
  readonly annualProgress = input.required<AnnualProgress>();

  readonly goalsUpdated = output<ReadingGoals>();

  protected readonly isEditModalOpen = signal<boolean>(false);

  protected readonly booksPercentage = computed<number>(() => {
    const target = this.goals().targetBooks;
    if (target <= 0) {
      return 0;
    }
    return Math.min(100, Math.round((this.annualProgress().completedBooks / target) * 100));
  });

  protected readonly pagesPercentage = computed<number>(() => {
    const target = this.goals().targetPages;
    if (target <= 0) {
      return 0;
    }
    return Math.min(100, Math.round((this.annualProgress().pagesRead / target) * 100));
  });

  protected readonly remainingBooks = computed<number>(() => {
    return Math.max(0, this.goals().targetBooks - this.annualProgress().completedBooks);
  });

  protected readonly remainingPages = computed<number>(() => {
    return Math.max(0, this.goals().targetPages - this.annualProgress().pagesRead);
  });

  protected readonly areAllGoalsCompleted = computed<boolean>(() => {
    return this.remainingBooks() === 0 && this.remainingPages() === 0;
  });

  protected openEditModal(): void {
    this.isEditModalOpen.set(true);
  }

  protected closeEditModal(): void {
    this.isEditModalOpen.set(false);
  }

  protected onGoalsSaved(updated: AnnualGoalSavePayload): void {
    this.goalsUpdated.emit(updated);
    this.closeEditModal();
  }
}
