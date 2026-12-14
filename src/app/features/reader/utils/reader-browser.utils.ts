import { DestroyRef, signal } from '@angular/core';

const READER_TAP_HINT_STORAGE_KEY = 'bookstack:reader-tap-hint-seen';
const READER_TAP_HINT_AUTO_DISMISS_MS = 3500;

export function hasSeenTapHint(doc: Document | null | undefined): boolean {
  try {
    return doc?.defaultView?.localStorage?.getItem(READER_TAP_HINT_STORAGE_KEY) === '1';
  } catch {
    return true;
  }
}

export function markTapHintSeen(doc: Document | null | undefined): void {
  try {
    doc?.defaultView?.localStorage?.setItem(READER_TAP_HINT_STORAGE_KEY, '1');
  } catch {
    // Ignore storage write errors in restricted contexts
  }
}

export async function toggleDocumentFullscreen(doc: Document | null | undefined): Promise<void> {
  if (!doc) {
    return;
  }
  try {
    if (doc.fullscreenElement) {
      await doc.exitFullscreen?.();
    } else {
      await doc.documentElement?.requestFullscreen?.();
    }
  } catch {
    // Ignore fullscreen permission errors
  }
}

export function exitDocumentFullscreen(doc: Document | null | undefined): void {
  if (doc?.fullscreenElement) {
    void doc.exitFullscreen?.().catch(() => undefined);
  }
}

export function createTapHintController(doc: Document | null | undefined, destroyRef: DestroyRef) {
  const visible = signal<boolean>(false);
  let timer: ReturnType<typeof setTimeout> | null = null;

  const dismiss = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (visible()) {
      visible.set(false);
    }
    markTapHintSeen(doc);
  };

  const showIfUnseen = (): void => {
    if (hasSeenTapHint(doc)) {
      return;
    }
    visible.set(true);
    timer = setTimeout(dismiss, READER_TAP_HINT_AUTO_DISMISS_MS);
  };

  destroyRef.onDestroy(() => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  });

  return { visible: visible.asReadonly(), showIfUnseen, dismiss };
}
