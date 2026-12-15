/** Sitewide JSON-LD: who runs the site. Recipe pages point their publisher at the same @id. */
export function organizationId(siteUrl: string): string {
  return `${siteUrl.replace(/\/+$/, "")}/#organization`;
}

export function siteJsonLd(siteUrl: string): Record<string, unknown> {
  const root = siteUrl.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId(root),
        name: "Not Cooking Club",
        url: `${root}/`,
        logo: { "@type": "ImageObject", url: `${root}/ncc-oauth-logo.png`, width: 512, height: 512 },
        description: "Not Cooking Club is a marketplace in Lisbon where home cooks sell homemade food and share their recipes.",
        email: "hello@notcookingclub.com",
        sameAs: ["https://instagram.com/notcookingclub"],
        areaServed: { "@type": "City", name: "Lisbon" },
      },
      {
        "@type": "WebSite",
        "@id": `${root}/#website`,
        name: "Not Cooking Club",
        url: `${root}/`,
        inLanguage: "en",
        publisher: { "@id": organizationId(root) },
      },
    ],
  };
}
