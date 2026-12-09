import { ErrorHandler, Injectable } from '@angular/core';

const BENIGN_RESIZE_OBSERVER_PATTERNS = [
  'ResizeObserver loop completed with undelivered notifications',
  'ResizeObserver loop limit exceeded',
] as const;

function isBenignResizeObserverMessage(message: unknown): boolean {
  if (typeof message !== 'string' || message.length === 0) {
    return false;
  }
  return BENIGN_RESIZE_OBSERVER_PATTERNS.some((pattern) => message.includes(pattern));
}

function isBenignResizeObserverError(error: unknown): boolean {
  if (typeof ErrorEvent !== 'undefined' && error instanceof ErrorEvent) {
    return isBenignResizeObserverMessage(error.message);
  }

  if (error instanceof Error) {
    if (isBenignResizeObserverMessage(error.message)) {
      return true;
    }
    const cause = error.cause;
    if (typeof ErrorEvent !== 'undefined' && cause instanceof ErrorEvent) {
      return isBenignResizeObserverMessage(cause.message);
    }
    if (cause instanceof Error) {
      return isBenignResizeObserverMessage(cause.message);
    }
    if (
      typeof cause === 'object' &&
      cause !== null &&
      'message' in cause &&
      isBenignResizeObserverMessage((cause as { message: unknown }).message)
    ) {
      return true;
    }
  }

  if (typeof error === 'string') {
    return isBenignResizeObserverMessage(error);
  }

  return false;
}

/**
 * Custom global ErrorHandler that filters out benign browser ResizeObserver loop
 * notifications (often surfaced via Angular's provideBrowserGlobalErrorListeners
 * as ErrorEvent wrappers with no Error instance) while delegating all genuine
 * application errors to Angular's default ErrorHandler.
 */
@Injectable()
export class GlobalErrorHandler extends ErrorHandler {
  override handleError(error: unknown): void {
    if (isBenignResizeObserverError(error)) {
      return;
    }
    super.handleError(error);
  }
}
