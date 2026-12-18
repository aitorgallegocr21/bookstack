import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UiStateService } from './ui-state.service';
import { UndoHistoryService } from './undo-history.service';

describe('UndoHistoryService', () => {
  let service: UndoHistoryService;
  let uiState: UiStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UndoHistoryService);
    uiState = TestBed.inject(UiStateService);
    service.clear();
  });

  it('records operations, undoes in LIFO order, and supports redo', async () => {
    const events: string[] = [];

    service.record({
      label: 'First',
      undo: () => {
        events.push('undo-1');
      },
      redo: () => {
        events.push('redo-1');
      },
    });
    service.record({
      label: 'Second',
      undo: () => {
        events.push('undo-2');
      },
      redo: () => {
        events.push('redo-2');
      },
    });

    expect(service.canUndo()).toBe(true);
    expect(service.canRedo()).toBe(false);
    expect(service.lastUndoLabel()).toBe('Second');

    const undone = await service.undo();
    expect(undone).toBe(true);
    expect(events).toEqual(['undo-2']);
    expect(service.lastUndoLabel()).toBe('First');
    expect(service.canRedo()).toBe(true);
    expect(service.lastRedoLabel()).toBe('Second');
    expect(uiState.toastMessage()).toContain('Second');

    const redone = await service.redo();
    expect(redone).toBe(true);
    expect(events).toEqual(['undo-2', 'redo-2']);
    expect(service.lastUndoLabel()).toBe('Second');
    expect(service.canRedo()).toBe(false);
  });

  it('ignores nested record() calls while an undo or redo callback is running', async () => {
    service.record({
      label: 'Outer',
      undo: () => {
        service.record({
          label: 'Nested should be ignored',
          undo: vi.fn(),
          redo: vi.fn(),
        });
      },
      redo: vi.fn(),
    });

    await service.undo();
    expect(service.undoStack().length).toBe(0);
    expect(service.redoStack().length).toBe(1);
  });

  it('prevents double-undo when undoById is called after Ctrl+Z already popped the operation', async () => {
    const undoSpy = vi.fn();
    const id = service.record({
      label: 'Delete book',
      undo: undoSpy,
      redo: vi.fn(),
    });
    expect(id).toBeTruthy();

    await service.undo();
    const secondTry = await service.undoById(id!);

    expect(secondTry).toBe(false);
    expect(undoSpy).toHaveBeenCalledTimes(1);
  });

  it('caps history stack at 30 entries and clears redo stack on new action', async () => {
    for (let i = 1; i <= 35; i++) {
      service.record({
        label: `Op ${i}`,
        undo: vi.fn(),
        redo: vi.fn(),
      });
    }

    expect(service.undoStack().length).toBe(30);
    expect(service.undoStack()[0].label).toBe('Op 6');
    expect(service.lastUndoLabel()).toBe('Op 35');

    await service.undo();
    expect(service.canRedo()).toBe(true);

    service.record({
      label: 'New branch',
      undo: vi.fn(),
      redo: vi.fn(),
    });
    expect(service.canRedo()).toBe(false);
  });
});
