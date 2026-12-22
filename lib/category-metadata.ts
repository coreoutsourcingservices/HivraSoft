import type { StorefrontCategoryNode } from "@/src/services/categories";
import { findCategoryRoot, resolveCategoryPath } from "@/src/services/categories";
import { plainText, type SeoInput } from "./seo";
import { STATIC_SEO } from "./seo-pages";
import { CATEGORY_SEO_COPY } from "./category-seo-copy";

const ROOT_ALIASES: Record<string, string[]> = {
  "new-launch": ["new-innerwear-online", "new-launch", "new-launches", "new-arrivals", "new-arrival"],
  "new-innerwear-online": ["new-innerwear-online", "new-launch", "new-launches", "new-arrivals", "new-arrival"],
  "bundle-pricing": ["bundle-pricing", "bundle-price", "bundle-prices", "bundle"],
};

export function categoryForPath(tree: StorefrontCategoryNode[], path: string) {
  const [department, ...parts] = path.split("/").filter(Boolean);
  const root = (ROOT_ALIASES[department] || [department])
    .map((slug) => findCategoryRoot(tree, slug)).find(Boolean);
  if (!root) return undefined;
  if (!parts.length) return root;
  return resolveCategoryPath(root, parts)?.at(-1);
}

/** Preserve custom admin copy; replace empty or category-label placeholders. */
export function categorySeoFromTree(tree: StorefrontCategoryNode[], path: string): SeoInput {
  const node = categoryForPath(tree, path);
  const name = node?.name || path.split("/").filter(Boolean).at(-1)?.replace(/-/g, " ") || "Collection";
  const staticCopy = STATIC_SEO[path];
  const metaTitle = plainText(node?.metaTitle);
  const metaDescription = plainText(node?.metaDescription);
  const reviewed = CATEGORY_SEO_COPY[path];
  const reviewedCopy = reviewed && reviewed[0].toLowerCase() === name.toLowerCase() ? reviewed : undefined;
  const labels = [name, node?.slug, path === "/men" ? "man" : ""].filter(Boolean).map((value) => value!.toLowerCase());
  const placeholder = (value: string) => labels.some(label => [label, `${label} h1`, `${label} h2`].includes(value.toLowerCase()));
  const customTitle = Boolean(metaTitle && !placeholder(metaTitle));
  const customDescription = Boolean(metaDescription && !placeholder(metaDescription));
  return {
    path,
    title: customTitle ? metaTitle : reviewedCopy?.[1] || staticCopy?.title || `Shop ${name} Online`,
    preserveTitle: customTitle,
    description: customDescription ? metaDescription : reviewedCopy?.[2] || staticCopy?.description || `Explore ${name} at HivraSoft. Browse available styles, colours and sizes with product details.`,
    preserveDescription: customDescription,
    image: node?.images[0]?.url,
  };
}
