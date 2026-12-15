export interface RecipeIngredient {
  item: string;
  /** Empty when the cook measures by eye. */
  amount?: string;
}

export interface RecipeQuestion {
  question: string;
  answer: string;
}

export interface RecipeQuote {
  text: string;
  source: string;
}

export interface RecipeImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
  /** Stock photo credit, shown under the photo until we have our own. */
  credit?: { site: "Unsplash" | "Pexels"; url: string; name?: string };
}

export interface Recipe {
  slug: string;
  collection: "larisa";
  title: string;
  /** One-sentence answer-first summary, shown under the title and used as the meta description. */
  summary: string;
  cook: string;
  writer: string;
  /** How the author appears on catalog cards, e.g. "Larisa, Dasha's mom". */
  authorLabel: string;
  published: string;
  story?: string[];
  facts?: { label: string; value: string }[];
  yield?: string;
  /** ISO 8601 durations for structured data. */
  prepTime?: string;
  cookTime?: string;
  totalTime?: string;
  category: string;
  cuisine?: string;
  keywords: string[];
  hero?: RecipeImage;
  /** A photo of one step, shown next to that step (1-based). */
  stepPhoto?: RecipeImage & { step: number };
  notebook?: RecipeImage;
  ingredients: RecipeIngredient[];
  glaze?: string;
  method: string[];
  /** The cook's own tips, shown as "What my mom says". */
  tips?: string[];
  quote?: RecipeQuote;
  questions?: RecipeQuestion[];
}
