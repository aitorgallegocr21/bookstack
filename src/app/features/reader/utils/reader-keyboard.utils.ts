import { ReaderDrawerTab } from '../models/reader.model';

export interface ReaderKeyboardContext {
  isBlocked: boolean;
  activeDrawer: ReaderDrawerTab | null;
  hudVisible: boolean;
  closeDrawer: () => void;
  hideHud: () => void;
  openSearchDrawer: () => void;
  toggleHud: () => void;
  toggleDrawer: (drawer: Exclude<ReaderDrawerTab, null>) => void;
  toggleFullscreen: () => void;
  goNext: () => void;
  goPrev: () => void;
  undo?: () => void;
  redo?: () => void;
}

/**
 * Handles keyboard shortcuts inside the eBook reader while respecting editable targets and modals.
 */
export function handleReaderKeydown(event: KeyboardEvent, context: ReaderKeyboardContext): void {
  if (context.isBlocked) {
    return;
  }

  if (event.key === 'Escape') {
    if (context.activeDrawer !== null) {
      event.preventDefault();
      context.closeDrawer();
      return;
    }
    if (context.hudVisible) {
      event.preventDefault();
      context.hideHud();
    }
    return;
  }

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
    event.preventDefault();
    context.openSearchDrawer();
    return;
  }

  const target = event.target as HTMLElement | null;
  const isEditable = Boolean(
    target &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable)
  );

  if ((event.ctrlKey || event.metaKey) && !event.altKey && !isEditable) {
    const modKey = event.key.toLowerCase();
    if (modKey === 'z' && !event.shiftKey && context.undo) {
      event.preventDefault();
      context.undo();
      return;
    }
    if (
      ((modKey === 'z' && event.shiftKey) || (modKey === 'y' && !event.shiftKey)) &&
      context.redo
    ) {
      event.preventDefault();
      context.redo();
      return;
    }
  }

  if (isEditable) {
    return;
  }

  const lowerKey = event.key.toLowerCase();
  if (lowerKey === 'm') {
    event.preventDefault();
    context.toggleHud();
  } else if (lowerKey === 't') {
    event.preventDefault();
    context.toggleDrawer('toc');
  } else if (lowerKey === 'b') {
    event.preventDefault();
    context.toggleDrawer('bookmarks');
  } else if (lowerKey === 'f' && !event.ctrlKey && !event.metaKey) {
    event.preventDefault();
    context.toggleFullscreen();
  } else if (
    event.key === 'ArrowRight' ||
    event.key === 'PageDown' ||
    (event.key === ' ' && !event.shiftKey)
  ) {
    event.preventDefault();
    context.goNext();
  } else if (
    event.key === 'ArrowLeft' ||
    event.key === 'PageUp' ||
    (event.key === ' ' && event.shiftKey)
  ) {
    event.preventDefault();
    context.goPrev();
  }
}
