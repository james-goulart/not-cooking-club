/* eslint-disable @next/next/no-img-element */
import { Card, type CatalogCard } from "./catalog-grid";
import type { Recipe, RecipeImage } from "./types";

const eyebrow = "text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground";
/** A plain white sheet of paper on the grey page: square corners, a soft shadow below. */
const sheet = "bg-card shadow-[0_22px_60px_-38px_rgba(21,23,26,0.38)]";
const sectionTitle = "text-3xl font-semibold tracking-tight";

function JsonLd({ data }: { data: Record<string, unknown>[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

function Byline({ recipe }: { recipe: Recipe }) {
  const date = new Date(recipe.published).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return (
    <p className="text-sm text-muted-foreground">
      Recipe by {recipe.cook}, my mom · Words by {recipe.writer} · <time dateTime={recipe.published}>{date}</time>
    </p>
  );
}

function Photo({ image, className = "", imgClassName = "rounded-2xl" }: { image: RecipeImage; className?: string; imgClassName?: string }) {
  return (
    <figure className={`flex flex-col gap-2 ${className}`}>
      <img src={image.src} alt={image.alt} width={image.width} height={image.height} className={`h-auto w-full object-cover ${imgClassName}`} />
      <figcaption className="text-sm text-muted-foreground">
        {image.credit ? (
          <>
            Photo{image.credit.name ? ` by ${image.credit.name}` : ""} on{" "}
            <a href={image.credit.url} className="underline underline-offset-4 hover:text-foreground" rel="noopener" target="_blank">
              {image.credit.site}
            </a>
          </>
        ) : (
          image.caption
        )}
      </figcaption>
    </figure>
  );
}

function Facts({ recipe }: { recipe: Recipe }) {
  return (
    <dl className="grid grid-cols-2 gap-x-5 gap-y-6 md:grid-cols-4 md:gap-0">
      {(recipe.facts ?? []).map((fact) => (
        <div key={fact.label} className="border-t border-foreground/10 pt-4 md:border-l md:border-t-0 md:px-6 md:pt-0 md:first:border-l-0 md:first:pl-0 md:last:pr-0">
          <dt className="text-sm font-semibold">{fact.label}</dt>
          <dd className="mt-2 text-sm leading-6 text-muted-foreground">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function IngredientList({ items }: { items: Recipe["ingredients"] }) {
  return (
    <ul>
      {items.map((ingredient) => (
        <li key={ingredient.item} className="flex items-baseline justify-between gap-4 border-b border-foreground/10 py-3.5 text-[15px] leading-6 last:border-b-0">
          <span>{ingredient.item}</span>
          {ingredient.amount ? <span className="shrink-0 text-right font-semibold tabular-nums">{ingredient.amount}</span> : null}
        </li>
      ))}
    </ul>
  );
}

function Ingredients({ recipe }: { recipe: Recipe }) {
  const half = Math.ceil(recipe.ingredients.length / 2);
  return (
    <section aria-labelledby="ingredients" className="flex flex-col gap-7">
      <h2 id="ingredients" className={sectionTitle}>Ingredients</h2>
      <div className="grid gap-x-12 md:grid-cols-2">
        <IngredientList items={recipe.ingredients.slice(0, half)} />
        <div className="border-t border-foreground/10 md:border-t-0">
          <IngredientList items={recipe.ingredients.slice(half)} />
        </div>
      </div>
      {recipe.glaze ? (
        <aside className="flex flex-col gap-2 bg-background p-6 sm:p-7">
          <h3 className="text-lg font-semibold">For the glaze</h3>
          <p className="text-[15px] leading-7 text-muted-foreground">{recipe.glaze}</p>
        </aside>
      ) : null}
    </section>
  );
}

function Method({ recipe }: { recipe: Recipe }) {
  const photo = recipe.stepPhoto;
  return (
    <section aria-labelledby="method" className="flex flex-col gap-8">
      <h2 id="method" className={sectionTitle}>Method</h2>
      <ol>
        {recipe.method.map((step, index) => {
          const n = index + 1;
          const withPhoto = photo && photo.step === n;
          return (
            <li key={step} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3 border-t border-foreground/10 py-7 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-5 sm:py-8">
              <span className="pt-0.5 text-xl font-semibold tabular-nums text-primary">{n}</span>
              <div className={withPhoto ? "grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_220px] md:gap-8" : undefined}>
                <p className="text-[17px] leading-8">{step}</p>
                {withPhoto ? <Photo image={photo} className="max-w-sm md:max-w-none" imgClassName="aspect-[4/3] rounded-lg" /> : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Tips({ recipe }: { recipe: Recipe }) {
  if (!recipe.tips?.length) return null;
  return (
    <section aria-labelledby="tips" className="flex flex-col gap-5">
      <h2 id="tips" className="text-2xl font-semibold tracking-tight">What my mom says</h2>
      <ul className="flex flex-col gap-3 border-l-4 border-primary pl-5">
        {recipe.tips.map((tip) => (
          <li key={tip} className="text-[17px] leading-8">{tip}</li>
        ))}
      </ul>
    </section>
  );
}

function Questions({ recipe }: { recipe: Recipe }) {
  if (!recipe.questions?.length) return null;
  return (
    <section aria-labelledby="questions" className="flex flex-col gap-7">
      <h2 id="questions" className={sectionTitle}>Asked in the kitchen</h2>
      <div className={`${sheet} px-6 sm:px-9`}>
        {recipe.questions.map((item, index) => (
          <details key={item.question} open={index === 0} className="group border-b border-foreground/10 last:border-b-0">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
              <h3 className="text-[17px] font-semibold leading-7">{item.question}</h3>
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0 text-primary transition-transform group-open:rotate-180 motion-reduce:transition-none">
                <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </summary>
            <p className="max-w-2xl pb-7 text-[15px] leading-7 text-muted-foreground">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function RecipePage({ recipe, jsonLd, related = [] }: { recipe: Recipe; jsonLd: Record<string, unknown>[]; related?: CatalogCard[] }) {
  return (
    <article lang="en" className="mx-auto flex w-full max-w-4xl flex-col gap-12 py-4 sm:gap-16">
      <JsonLd data={jsonLd} />

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">
        <header className="flex flex-col gap-4">
          <p className={eyebrow}>
            <a href="/recipes" className="hover:text-foreground">Recipes</a> · {recipe.cook}
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{recipe.title}</h1>
          <Byline recipe={recipe} />
          <p className="text-lg leading-relaxed sm:text-xl">{recipe.summary}</p>
          <a href="#recipe" className="w-fit text-sm font-medium text-primary underline underline-offset-4">Jump to the recipe</a>
        </header>
        {recipe.hero ? <Photo image={recipe.hero} imgClassName="aspect-[4/3] rounded-2xl" /> : null}
        {recipe.story?.length ? (
          <div className="flex flex-col gap-4 text-base leading-relaxed sm:text-[17px]">
            {recipe.story.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
        ) : null}
        {recipe.quote ? (
          <figure className="flex flex-col gap-3 border-l-4 border-primary pl-5">
            <blockquote className="text-lg leading-relaxed">“{recipe.quote.text}”</blockquote>
            <figcaption className="text-sm text-muted-foreground">{recipe.quote.source}</figcaption>
          </figure>
        ) : null}
      </div>

      <div id="recipe" className={`${sheet} flex scroll-mt-24 flex-col gap-10 p-6 sm:gap-12 sm:p-10 lg:p-14`}>
        {recipe.facts?.length ? (
          <>
            <Facts recipe={recipe} />
            <hr className="border-foreground/10" />
          </>
        ) : null}
        <Ingredients recipe={recipe} />
        <hr className="border-foreground/10" />
        <Method recipe={recipe} />
      </div>

      <Tips recipe={recipe} />

      <Questions recipe={recipe} />

      {recipe.notebook ? (
        <section aria-labelledby="notebook" className="flex flex-col gap-5">
          <h2 id="notebook" className="text-2xl font-semibold tracking-tight">From her notebook</h2>
          <Photo image={recipe.notebook} className="max-w-xs" imgClassName={sheet} />
        </section>
      ) : null}

      {related.length ? (
        <section aria-labelledby="more-recipes" className="flex flex-col gap-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="more-recipes" className="text-2xl font-semibold tracking-tight">More recipes</h2>
            <a href="/recipes" className="text-sm font-medium text-primary underline underline-offset-4">All recipes</a>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {related.map((card) => (
              <Card key={card.key} card={card} titleAs="h3" />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
