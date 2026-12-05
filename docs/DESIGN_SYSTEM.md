# Design system

Mobile-first. shadcn/ui base-nova primitives live in `src/components/ui` and use Base UI. Shared product components live beside them and are exported from `@/components`.

No logo, brand colour, or typeface was supplied. The palette and Geist pairing below are provisional. Replace the token values when brand assets arrive. Do not treat the fictional cooks or dishes as photographed subjects.

## Tokens

Defined in `src/app/globals.css`.

| Token | Light value | Use |
| --- | --- | --- |
| `--background` | `#f6f1e8` | Page cream |
| `--foreground` | `#241c17` | Ink |
| `--card` / `--popover` | `#fbf7f2` | Surfaces |
| `--primary` | `#7a1f1a` | Deep red actions |
| `--primary-foreground` | `#fbf7f2` | Text on red |
| `--secondary` / `--muted` | `#efe8dc` | Quiet fills and image fallbacks |
| `--muted-foreground` | `#5c534c` | Secondary text, 6.6:1 on cream |
| `--accent` | `#f3e6e3` | Warm blush, used sparingly |
| `--destructive` | `#8e241c` | Errors |
| `--border` / `--input` | `#e4d9c8` | Hairline rules |
| `--ring` | `#7a1f1a` | Focus |
| `--radius` | `0.25rem` | Sharp corners. Avoid pills and large radii |
| `--shadow-hairline` | `0 0 0 1px var(--border)` | Prefer a border over a drop shadow |
| `--tap-target` / `--spacing-tap` | `2.75rem` (44px) | `min-h-tap`, `size-tap` on actions |
| `--page-max` | `72rem` | One constrained main column |

Primary text on the red button is 9.6:1. Ink on cream is 14.8:1. Dark tokens exist for a future theme. The baseline does not add a theme toggle.

Typography is Geist Sans and Geist Mono, wired to `--font-sans` and `--font-mono`. Wordmarks use wide uppercase tracking. Titles use medium weight and tight tracking. Prices use tabular numerals.

Breakpoints are the Tailwind defaults: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px. Design for 375–430px first. The header collapses to a wordmark, cart count, and menu below `md`.

## Components

Existing props stay compatible. New props are optional.

| Component | Props |
| --- | --- |
| `Price` | `cents`, `locale`, optional `className` |
| `DishCard` | `dish`, `locale`, `href`, `addLabel`, `unavailableLabel`, optional `onAdd`, optional `imageFallbackLabel` |
| `CookCard` | `cook`, `locale`, `href`, optional `imageFallbackLabel` |
| `ConfirmDialog` | `open`, `title`, `description`, `confirmLabel`, `cancelLabel`, `onConfirm`, `onCancel` |
| `ImageFrame` | `src`, `alt`, `fallbackLabel`, optional `ratio` (`landscape`, `square`, `portrait`), optional `className` |
| `QuantitySelector` | `value`, `onChange`, `decreaseLabel`, `increaseLabel`, `inputLabel`, optional `min`, optional `max` (default 1–20) |
| `Field` | `label`, `htmlFor`, `children`, optional `hint`, optional `error`. Pair the control with `fieldDescribedBy` |
| `Feedback` | `title`, optional `tone` (`info`, `success`, `warning`, `error`), optional `children` |
| `EmptyState` | `title`, optional `description`, optional `action` |
| `ErrorState` | `title`, optional `description`, optional `retryLabel`, optional `onRetry` |
| `Skeleton` | optional `className` |

`DishCard` renders the add button only when the dish is available and `onAdd` is set. Otherwise it shows `unavailableLabel`.

`ImageFrame` shows `fallbackLabel` when `src` is missing or the file fails. It does not invent a photograph.

Buttons, inputs, badges, dialogs, and sheets keep their shadcn variant APIs. Default and large buttons, and icon buttons, are at least 44px. `xs` and `sm` stay compact for dense chrome.

Feature screens own copy through their `i18n.ts` dictionaries. These components receive already translated strings. `DishCard` and `CookCard` supply a locale-matched photograph fallback only when `imageFallbackLabel` is omitted.

The development gallery is `/dev/ui`. It renders only when `NODE_ENV` and `APP_ENV` are not `production`.

Only the shell agent edits `src/components`, `src/app/globals.css`, and `src/app/layout.tsx`. Other agents compose the exported components and the primitives in `@/components/ui`.
