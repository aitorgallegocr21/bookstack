import { Injectable, computed, inject, signal } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { UiStateService } from './ui-state.service';

export interface UndoableOperation {
  readonly id?: string;
  readonly label: string;
  readonly undo: () => Promise<void> | void;
  readonly redo: () => Promise<void> | void;
}

export interface RecordedUndoOperation {
  readonly id: string;
  readonly label: string;
  readonly timestamp: number;
  readonly undo: () => Promise<void> | void;
  readonly redo: () => Promise<void> | void;
}

const MAX_HISTORY_ENTRIES = 30;

@Injectable({
  providedIn: 'root',
})
export class UndoHistoryService {
  private readonly uiState = inject(UiStateService);
  private readonly i18n = inject(I18nService);

  readonly undoStack = signal<readonly RecordedUndoOperation[]>([]);
  readonly redoStack = signal<readonly RecordedUndoOperation[]>([]);
  readonly isApplying = signal<boolean>(false);

  readonly canUndo = computed<boolean>(() => this.undoStack().length > 0 && !this.isApplying());
  readonly canRedo = computed<boolean>(() => this.redoStack().length > 0 && !this.isApplying());
  readonly lastUndoLabel = computed<string | null>(() => this.undoStack().at(-1)?.label ?? null);
  readonly lastRedoLabel = computed<string | null>(() => this.redoStack().at(-1)?.label ?? null);

  /**
   * Records a reversible operation onto the session undo stack.
   * Nested calls triggered while an undo/redo callback is running are ignored automatically.
   */
  record(operation: UndoableOperation): string | null {
    if (this.isApplying()) {
      return null;
    }

    const id = operation.id ?? crypto.randomUUID();
    const entry: RecordedUndoOperation = {
      id,
      label: operation.label,
      timestamp: Date.now(),
      undo: operation.undo,
      redo: operation.redo,
    };

    this.undoStack.update((stack) => {
      const next = [...stack, entry];
      return next.length > MAX_HISTORY_ENTRIES
        ? next.slice(next.length - MAX_HISTORY_ENTRIES)
        : next;
    });
    this.redoStack.set([]);
    return id;
  }

  /**
   * Undoes the most recent operation and moves it onto the redo stack.
   */
  async undo(): Promise<boolean> {
    if (this.isApplying()) {
      return false;
    }

    const stack = this.undoStack();
    const entry = stack.at(-1);
    if (!entry) {
      return false;
    }

    this.undoStack.set(stack.slice(0, -1));
    this.isApplying.set(true);
    try {
      await Promise.resolve(entry.undo());
      this.redoStack.update((redo) => {
        const next = [...redo, entry];
        return next.length > MAX_HISTORY_ENTRIES
          ? next.slice(next.length - MAX_HISTORY_ENTRIES)
          : next;
      });
      const toastT = this.i18n.t().toast;
      this.uiState.showToast(toastT.undoneToast.replace('{action}', entry.label), {
        actionLabel: toastT.redoAction,
        onAction: () => {
          void this.redo();
        },
        durationMs: 3500,
      });
      return true;
    } catch (error: unknown) {
      console.error('[UndoHistoryService] Failed to undo operation:', entry.label, error);
      return false;
    } finally {
      this.isApplying.set(false);
    }
  }

  /**
   * Undoes a specific recorded operation by ID (used by ephemeral toast Undo buttons
   * so toast clicks and Ctrl+Z share the exact same stack without double-undoing).
   */
  async undoById(id: string): Promise<boolean> {
    if (this.isApplying()) {
      return false;
    }
    const stack = this.undoStack();
    if (stack.at(-1)?.id === id) {
      return this.undo();
    }

    const index = stack.findIndex((item) => item.id === id);
    if (index === -1) {
      return false;
    }

    const entry = stack[index];
    this.undoStack.set([...stack.slice(0, index), ...stack.slice(index + 1)]);
    this.isApplying.set(true);
    try {
      await Promise.resolve(entry.undo());
      this.redoStack.update((redo) => {
        const next = [...redo, entry];
        return next.length > MAX_HISTORY_ENTRIES
          ? next.slice(next.length - MAX_HISTORY_ENTRIES)
          : next;
      });
      const toastT = this.i18n.t().toast;
      this.uiState.showToast(toastT.undoneToast.replace('{action}', entry.label), {
        actionLabel: toastT.redoAction,
        onAction: () => {
          void this.redo();
        },
        durationMs: 3500,
      });
      return true;
    } catch (error: unknown) {
      console.error('[UndoHistoryService] Failed to undo operation by ID:', entry.label, error);
      return false;
    } finally {
      this.isApplying.set(false);
    }
  }

  /**
   * Re-applies the most recently undone operation and moves it back to the undo stack.
   */
  async redo(): Promise<boolean> {
    if (this.isApplying()) {
      return false;
    }

    const stack = this.redoStack();
    const entry = stack.at(-1);
    if (!entry) {
      return false;
    }

    this.redoStack.set(stack.slice(0, -1));
    this.isApplying.set(true);
    try {
      await Promise.resolve(entry.redo());
      this.undoStack.update((undo) => {
        const next = [...undo, entry];
        return next.length > MAX_HISTORY_ENTRIES
          ? next.slice(next.length - MAX_HISTORY_ENTRIES)
          : next;
      });
      const toastT = this.i18n.t().toast;
      this.uiState.showToast(toastT.redoneToast.replace('{action}', entry.label), {
        actionLabel: toastT.undoAction,
        onAction: () => {
          void this.undo();
        },
        durationMs: 3500,
      });
      return true;
    } catch (error: unknown) {
      console.error('[UndoHistoryService] Failed to redo operation:', entry.label, error);
      return false;
    } finally {
      this.isApplying.set(false);
    }
  }

  /**
   * Clears all undo/redo history (e.g. after a factory reset or full backup overwrite).
   */
  clear(): void {
    this.undoStack.set([]);
    this.redoStack.set([]);
  }
}
