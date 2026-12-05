import { publicImageSrc } from "@/features/catalogue/facts";

export function FoodMedia({
  imagePath,
  title,
  fixtureLabel,
}: {
  imagePath: string | null;
  title: string;
  fixtureLabel: string;
}) {
  const src = publicImageSrc(imagePath);
  if (src) {
    return (
      // Storage keys are not public URLs yet, and next/image remote patterns are not configured.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={title} className="aspect-[4/3] w-full rounded-xl border object-cover" />
    );
  }

  const initial = title.trim().charAt(0).toUpperCase() || "·";
  return (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-xl border bg-muted px-4 text-center">
      <span className="text-4xl font-medium text-foreground" aria-hidden="true">
        {initial}
      </span>
      <p className="max-w-xs text-xs leading-snug text-muted-foreground">{fixtureLabel}</p>
    </div>
  );
}
