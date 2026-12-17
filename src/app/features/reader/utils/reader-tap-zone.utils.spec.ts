import { describe, expect, it } from 'vitest';

import {
  clampSelectionAnchorRect,
  hasActiveSelectionText,
  resolveReaderTapZone,
} from './reader-tap-zone.utils';

describe('resolveReaderTapZone', () => {
  it('resolves left, center, and right zones in paginated mode without iframe offset', () => {
    expect(
      resolveReaderTapZone({
        clientX: 100,
        viewportLeft: 0,
        viewportWidth: 1000,
        layoutMode: 'paginated',
      })
    ).toBe('prev');

    expect(
      resolveReaderTapZone({
        clientX: 500,
        viewportLeft: 0,
        viewportWidth: 1000,
        layoutMode: 'paginated',
      })
    ).toBe('toggle-hud');

    expect(
      resolveReaderTapZone({
        clientX: 850,
        viewportLeft: 0,
        viewportWidth: 1000,
        layoutMode: 'paginated',
      })
    ).toBe('next');
  });

  it('projects scrolled multi-column foliate-js iframe coordinates accurately onto the visible viewport', () => {
    // Simulate a 400px-wide mobile viewport on page 3 where foliate-js positioned
    // the iframe at left = -800px and the user taps the center of the visible screen (x = 200 inside host, which is clientX = 1000 inside the iframe).
    expect(
      resolveReaderTapZone({
        clientX: 1000,
        viewportLeft: 0,
        viewportWidth: 400,
        iframeLeft: -800,
        layoutMode: 'paginated',
      })
    ).toBe('toggle-hud');

    // Left zone tap (50px from visible left edge -> clientX = 850 inside iframe)
    expect(
      resolveReaderTapZone({
        clientX: 850,
        viewportLeft: 0,
        viewportWidth: 400,
        iframeLeft: -800,
        layoutMode: 'paginated',
      })
    ).toBe('prev');

    // Right zone tap (350px from visible left edge -> clientX = 1150 inside iframe)
    expect(
      resolveReaderTapZone({
        clientX: 1150,
        viewportLeft: 0,
        viewportWidth: 400,
        iframeLeft: -800,
        layoutMode: 'paginated',
      })
    ).toBe('next');
  });

  it('accounts for non-zero viewportLeft offset on desktop side-rail/centered layouts', () => {
    expect(
      resolveReaderTapZone({
        clientX: 300,
        viewportLeft: 100,
        viewportWidth: 1000,
        iframeLeft: 100,
        layoutMode: 'paginated',
      })
    ).toBe('toggle-hud');

    expect(
      resolveReaderTapZone({
        clientX: 250,
        viewportLeft: 100,
        viewportWidth: 1000,
        layoutMode: 'paginated',
      })
    ).toBe('prev');
  });

  it('treats boundary ratios 0.3 and 0.7 as center toggle-hud', () => {
    expect(
      resolveReaderTapZone({
        clientX: 300,
        viewportLeft: 0,
        viewportWidth: 1000,
        layoutMode: 'paginated',
      })
    ).toBe('toggle-hud');

    expect(
      resolveReaderTapZone({
        clientX: 700,
        viewportLeft: 0,
        viewportWidth: 1000,
        layoutMode: 'paginated',
      })
    ).toBe('toggle-hud');
  });

  it('always returns toggle-hud in scrolled reflowable mode', () => {
    expect(
      resolveReaderTapZone({
        clientX: 50,
        viewportLeft: 0,
        viewportWidth: 1000,
        layoutMode: 'scrolled',
        isFixedLayout: false,
      })
    ).toBe('toggle-hud');

    expect(
      resolveReaderTapZone({
        clientX: 950,
        viewportLeft: 0,
        viewportWidth: 1000,
        layoutMode: 'scrolled',
        isFixedLayout: false,
      })
    ).toBe('toggle-hud');
  });

  it('keeps 30/40/30 tap zones for fixed-layout publications even when layoutMode is scrolled', () => {
    expect(
      resolveReaderTapZone({
        clientX: 100,
        viewportLeft: 0,
        viewportWidth: 1000,
        layoutMode: 'scrolled',
        isFixedLayout: true,
      })
    ).toBe('prev');

    expect(
      resolveReaderTapZone({
        clientX: 900,
        viewportLeft: 0,
        viewportWidth: 1000,
        layoutMode: 'scrolled',
        isFixedLayout: true,
      })
    ).toBe('next');
  });

  it('falls back safely to toggle-hud when viewportWidth is invalid', () => {
    expect(
      resolveReaderTapZone({
        clientX: 100,
        viewportLeft: 0,
        viewportWidth: 0,
        layoutMode: 'paginated',
      })
    ).toBe('toggle-hud');
  });

  it('detects active non-empty selection text safely', () => {
    expect(hasActiveSelectionText(null)).toBe(false);
    expect(hasActiveSelectionText(undefined)).toBe(false);
    expect(hasActiveSelectionText('   \n\t ')).toBe(false);
    expect(hasActiveSelectionText('  selected passage  ')).toBe(true);
  });

  it('clamps selection anchor coordinates safely within host viewport bounds', () => {
    expect(
      clampSelectionAnchorRect(
        { top: -40, left: -20, width: 140, height: 24 },
        { width: 360, height: 640, padding: 8 }
      )
    ).toEqual({
      top: 8,
      left: 8,
      width: 140,
      height: 24,
    });

    expect(
      clampSelectionAnchorRect(
        { top: 700, left: 400, width: 120, height: 30 },
        { width: 360, height: 640, padding: 8 }
      )
    ).toEqual({
      top: 602,
      left: 232,
      width: 120,
      height: 30,
    });
  });
});
