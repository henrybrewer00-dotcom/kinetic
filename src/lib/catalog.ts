import index from "../../components/index.json";

export type ComponentEntry = { slug: string; name: string; category: string; width: number; height: number; tags?: string };

/** Every component in components/. Counts on the site come from here. */
export const CATALOG: ComponentEntry[] = index;

export const COMPONENT_COUNT = CATALOG.length;

/** Category order follows components/index.json. */
export const CATEGORIES: string[] = [...new Set(CATALOG.map((c) => c.category))];

export const countIn = (cat: string) => CATALOG.filter((c) => c.category === cat).length;

export const bySlug = (slug: string) => CATALOG.find((c) => c.slug === slug);

/** Where the built site serves a component file. */
export const fileUrl = (slug: string) => `/c/${slug}.html`;
