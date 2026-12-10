export type CatalogItem = {
  id: number;
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
};

export type AddOn = CatalogItem & { default_price: string; default_duration_minutes: number };
export type ServiceOption = {
  add_on: number;
  name: string;
  add_on_active: boolean;
  price_override: string | null;
  duration_override_minutes: number | null;
  is_active: boolean;
  effective_price: string;
  effective_duration_minutes: number;
};
export type Service = CatalogItem & {
  base_price: string;
  duration_minutes: number;
  duration_max_minutes: number | null;
  options: ServiceOption[];
  summary: string;
  image_url: string;
  image_alt: string;
  gallery: { id: number; url: string }[];
  categories: string[];
  category: number | null;
  checklist: { title: string; items: string[] }[];
  exclusions: string[];
};
export type Category = CatalogItem;
export type CatalogView = "all" | "categories" | "add-ons";
export type Resource = "services" | "add-ons" | "service-categories";

const currency = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });
export const formatPrice = (price: string) => currency.format(Number(price));
