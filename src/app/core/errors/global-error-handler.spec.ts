import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GlobalErrorHandler } from './global-error-handler';

describe('GlobalErrorHandler', () => {
  let handler: GlobalErrorHandler;
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: ErrorHandler, useClass: GlobalErrorHandler }],
    });
    handler = TestBed.inject(ErrorHandler) as GlobalErrorHandler;
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('ignores benign ResizeObserver loop ErrorEvent instances', () => {
    const event = new ErrorEvent('error', {
      message: 'ResizeObserver loop completed with undelivered notifications.',
    });

    handler.handleError(event);

    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it('ignores Angular ErrorEvent wrappers whose cause is a ResizeObserver loop', () => {
    const event = new ErrorEvent('error', {
      message: 'ResizeObserver loop limit exceeded',
    });
    const wrapped = new Error('An ErrorEvent with no error occurred', { cause: event });

    handler.handleError(wrapped);

    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it('ignores direct ResizeObserver loop Error messages', () => {
    handler.handleError(new Error('ResizeObserver loop completed with undelivered notifications.'));

    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it('forwards genuine application errors to Angular default ErrorHandler', () => {
    const genuineError = new Error('Database write failed');

    handler.handleError(genuineError);

    expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
  });

  it('forwards unrelated ErrorEvent wrappers to Angular default ErrorHandler', () => {
    const event = new ErrorEvent('error', {
      message: 'Script error.',
    });
    const wrapped = new Error('An ErrorEvent with no error occurred', { cause: event });

    handler.handleError(wrapped);

    expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
  });
});
