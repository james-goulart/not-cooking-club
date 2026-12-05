# Design system

Mobile-first. shadcn/ui base-nova primitives live in `src/components/ui` and use Base UI. Shared product components live beside them and are exported from `@/components`.

## Tokens

Defined in `src/app/globals.css`.

- shadcn color tokens: `--background`, `--foreground`, `--card`, `--primary`, `--muted`, `--destructive`, `--border`, and their `-foreground` pairs.
- `--radius: 0.625rem` with the generated `--radius-sm` through `--radius-4xl` scale.
- `--tap-target` and Tailwind spacing `--spacing-tap` are `2.75rem` (44px). Use `min-h-tap` on actions.
- `--page-max: 72rem`. The root layout already constrains `main`.
- Fonts: Geist Sans and Geist Mono, wired to `--font-sans` and `--font-mono`.
- Dark tokens exist. The baseline does not add a theme toggle.

## Components

| Component | Props |
| --- | --- |
| `Price` | `cents`, `locale`, optional `className` |
| `DishCard` | `dish`, `locale`, `href`, `addLabel`, `unavailableLabel`, optional `onAdd` |
| `CookCard` | `cook`, `locale`, `href` |
| `ConfirmDialog` | `open`, `title`, `description`, `confirmLabel`, `cancelLabel`, `onConfirm`, `onCancel` |

`DishCard` renders the add button only when the dish is available and `onAdd` is set. Otherwise it shows `unavailableLabel`.

Feature screens own copy through their `i18n.ts` dictionaries. These components receive already translated strings.

Only the shell agent edits `src/components`, `src/app/globals.css`, and `src/app/layout.tsx`. Other agents compose the exported components and the primitives in `@/components/ui`.
