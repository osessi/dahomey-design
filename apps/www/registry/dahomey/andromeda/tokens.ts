/**
 * Andromeda Legacy, tokens.ts, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

//
// Andromeda: free and open source (MIT). These components and tokens are
// free to use, forever. Andromeda Pro, the expanded premium system, lives
// at https://aicanvas.me/andromeda.
//

export const tokens = {
  color: {
    // On surface.base: primary, secondary and muted keep 4.5:1 or more, faint 3:1 (large text).
    text: {
      primary:   'var(--foreground)',
      secondary: 'color-mix(in srgb, var(--foreground) 78%, transparent)',
      muted:     'var(--muted-foreground)',
      faint:     'color-mix(in srgb, var(--muted-foreground) 75%, transparent)',
    },
    surface: {
      base:    'var(--background)',
      raised:  'var(--surface-1)',
      overlay: 'var(--surface-2)',
      hover:   'var(--surface-2)',
      active:  'var(--surface-3)',
      alpha:   'rgba(0, 0, 0, 0.65)',
    },
    border: {
      subtle: 'var(--border)',
      base:   'color-mix(in srgb, var(--foreground) 20%, transparent)',
      bright: 'color-mix(in srgb, var(--foreground) 32%, transparent)',
      strong: 'var(--muted-foreground)',
      alpha:  'color-mix(in srgb, var(--foreground) 16%, transparent)',
    },
    accent: {
      100:   'color-mix(in srgb, var(--primary) 45%, var(--foreground))',
      200:   'color-mix(in srgb, var(--primary) 72%, var(--foreground))',
      300:   'var(--primary)',
      400:   'color-mix(in srgb, var(--primary) 70%, var(--background))',
      500:   'color-mix(in srgb, var(--primary) 30%, var(--background))',
      alpha: 'color-mix(in srgb, var(--primary) 24%, transparent)',
      // Foreground on 500 fills: keep 4.5:1 or more against the 500 stop when retuning.
      on:    'color-mix(in srgb, var(--primary) 45%, var(--foreground))',
    },
    red: {
      100:   'color-mix(in srgb, var(--destructive) 45%, var(--foreground))',
      200:   'color-mix(in srgb, var(--destructive) 72%, var(--foreground))',
      300:   'var(--destructive)',
      400:   'color-mix(in srgb, var(--destructive) 70%, var(--background))',
      500:   'color-mix(in srgb, var(--destructive) 30%, var(--background))',
      alpha: 'color-mix(in srgb, var(--destructive) 24%, transparent)',
      on:    'color-mix(in srgb, var(--destructive) 45%, var(--foreground))',
    },
    orange: {
      100:   'color-mix(in srgb, var(--primary) 45%, var(--foreground))',
      200:   'color-mix(in srgb, var(--primary) 72%, var(--foreground))',
      300:   'var(--primary)',
      400:   'color-mix(in srgb, var(--primary) 70%, var(--background))',
      500:   'color-mix(in srgb, var(--primary) 30%, var(--background))',
      alpha: 'color-mix(in srgb, var(--primary) 24%, transparent)',
      on:    'color-mix(in srgb, var(--primary) 45%, var(--foreground))',
    },
    gradient: {
      accentFade:  'var(--surface-1)',
      accentSweep: 'var(--surface-1)',
      surfaceSoft: 'var(--surface-1)',
    },
  },
  typography: {
    // Keep the fallback inside var(): an undefined var without one voids the whole font list.
    fontSans: "var(--font-mono), ui-monospace, monospace",
    fontMono: "var(--font-mono), ui-monospace, monospace",
    size: {
      xs:   '10px',
      sm:   '12px',
      md:   '14px',
      lg:   '15px',
      xl:   '18px',
      '2xl':'22px',
      '3xl':'28px',
      '4xl':'36px',
      '5xl':'48px',
    },
    weight: {
      thin:     200,
      regular:  400,
      medium:   500,
      semibold: 600,
      bold:     700,
    },
    lineHeight: {
      none:    1,
      tight:   1.1,
      snug:    1.25,
      normal:  1.5,
      relaxed: 1.6,
    },
    tracking: {
      tight:  '0',
      normal: '0.02em',
      wide:   '0.08em',
      wider:  '0.14em',
      widest: '0.22em',
    },
  },
  spacing: {
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10:'40px',
    12:'48px',
  },
  radius: {
    none: '0',
    sm:   '2px',
    md:   '3px',
    // The 0px fallback must match the default andromedaVars() emits for this var.
    frame: 'var(--andromeda-radius-frame, 0px)',
  },
  opacity: {
    disabled: 0.4,
  },
  iconSize: {
    xs: 12,
    sm: 16,
    md: 18,
    lg: 20,
    xl: 22,
  },
  effect: {
    blurSm: '2px',
    blurLg: '8px',
    glow:   '8px',
    shadowColor: 'transparent',
    shadowX:     '0px',
    shadowY:     '10px',
    shadowBlur:  '24px',
    // The tier fallbacks repeat the four primitives above; change them together.
    shadowSm: 'var(--andromeda-shadow-x, 0px) calc(var(--andromeda-shadow-y, 10px) * 0.4) calc(var(--andromeda-shadow-blur, 24px) * 0.4) var(--andromeda-shadow-color, var(--andromeda-theme-shadow-color, rgba(0, 0, 0, 0.45)))',
    shadowMd: 'var(--andromeda-shadow-x, 0px) calc(var(--andromeda-shadow-y, 10px) * 0.8) calc(var(--andromeda-shadow-blur, 24px) * 0.9) var(--andromeda-shadow-color, var(--andromeda-theme-shadow-color, rgba(0, 0, 0, 0.45)))',
    shadowLg: 'var(--andromeda-shadow-x, 0px) var(--andromeda-shadow-y, 10px) var(--andromeda-shadow-blur, 24px) var(--andromeda-shadow-color, var(--andromeda-theme-shadow-color, rgba(0, 0, 0, 0.45)))',
  },
  chart: {
    fillOpacity:      0.12,
    fillOpacityFaint: 0.06,
    lineWidth:        1.5,
    dash:             '2 4',
    swatch:           '8px',
  },
  border: {
    // thin's 1px fallback mirrors width; change both.
    width: '1px',
    thin: 'var(--andromeda-border-width, 1px) solid',
  },
  marker: {
    size:        12,
    offset:      0,
    borderWidth: 1,
  },
  layout: {
    sidebarWidth: '224px',
    headerHeight: '60px',
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
  },
  motion: {
    duration: {
      fast:    '80ms',
      normal:  '140ms',
      slow:    '200ms',
      cascade: '500ms',
      row:     '350ms',
      countup: '1800ms',
    },
    easing: {
      standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
      out:      'cubic-bezier(0, 0, 0.2, 1)',
      in:       'cubic-bezier(0.4, 0, 1, 1)',
      sharp:    'cubic-bezier(0.4, 0, 0.6, 1)',
    },
    stagger: {
      cascade:     '60ms',
      row:         '40ms',
      progressBar: '120ms',
    },
  },
};

export const light = {
  color: {
    // On surface.base: primary, secondary and muted keep 4.5:1 or more, faint 3:1 (large text).
    text: {
      primary:   'var(--foreground)',
      secondary: 'color-mix(in srgb, var(--foreground) 78%, transparent)',
      muted:     'var(--muted-foreground)',
      faint:     'color-mix(in srgb, var(--muted-foreground) 75%, transparent)',
    },
    surface: {
      base:    'var(--background)',
      raised:  'var(--surface-1)',
      overlay: 'var(--surface-2)',
      hover:   'var(--surface-2)',
      active:  'var(--surface-3)',
      alpha:   'rgba(0, 0, 0, 0.45)',
    },
    border: {
      subtle: 'var(--border)',
      base:   'color-mix(in srgb, var(--foreground) 20%, transparent)',
      bright: 'color-mix(in srgb, var(--foreground) 32%, transparent)',
      strong: 'var(--muted-foreground)',
      alpha:  'color-mix(in srgb, var(--foreground) 16%, transparent)',
    },
    accent: {
      100:   'color-mix(in srgb, var(--primary) 45%, var(--foreground))',
      200:   'color-mix(in srgb, var(--primary) 72%, var(--foreground))',
      300:   'var(--primary)',
      400:   'color-mix(in srgb, var(--primary) 70%, var(--background))',
      500:   'color-mix(in srgb, var(--primary) 30%, var(--background))',
      alpha: 'color-mix(in srgb, var(--primary) 24%, transparent)',
      on:    'color-mix(in srgb, var(--primary) 45%, var(--foreground))',
    },
    red: {
      100:   'color-mix(in srgb, var(--destructive) 45%, var(--foreground))',
      200:   'color-mix(in srgb, var(--destructive) 72%, var(--foreground))',
      300:   'var(--destructive)',
      400:   'color-mix(in srgb, var(--destructive) 70%, var(--background))',
      500:   'color-mix(in srgb, var(--destructive) 30%, var(--background))',
      alpha: 'color-mix(in srgb, var(--destructive) 24%, transparent)',
      on:    'color-mix(in srgb, var(--destructive) 45%, var(--foreground))',
    },
    orange: {
      100:   'color-mix(in srgb, var(--primary) 45%, var(--foreground))',
      200:   'color-mix(in srgb, var(--primary) 72%, var(--foreground))',
      300:   'var(--primary)',
      400:   'color-mix(in srgb, var(--primary) 70%, var(--background))',
      500:   'color-mix(in srgb, var(--primary) 30%, var(--background))',
      alpha: 'color-mix(in srgb, var(--primary) 24%, transparent)',
      on:    'color-mix(in srgb, var(--primary) 45%, var(--foreground))',
    },
    gradient: {
      accentFade:  'var(--surface-1)',
      accentSweep: 'var(--surface-1)',
      surfaceSoft: 'var(--surface-1)',
    },
  },
  effect: {
    shadowColor: 'transparent',
  },
};
