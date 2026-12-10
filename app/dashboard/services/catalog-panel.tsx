import { djangoRequest } from "../../auth-session";
import CatalogManager from "./catalog-manager";
import CategoryManager from "./category-manager";
import type { AddOn, CatalogView, Category, Service } from "./types";

async function load<T>(path: string, access: string): Promise<T | null> {
  try {
    const response = await djangoRequest(path, { access });
    return response.ok ? await response.json() as T : null;
  } catch {
    return null;
  }
}

export default async function CatalogPanel({ access, canEdit, view }: { access: string; canEdit: boolean; view: CatalogView }) {
  const unavailable = <p className="catalog-notice" role="alert">The catalog could not be loaded. Reload this page to try again.</p>;
  if (view === "categories") {
    const categories = await load<Category[]>("/api/admin/service-categories/", access);
    return categories ? <CategoryManager items={categories} canEdit={canEdit} /> : unavailable;
  }
  if (view === "add-ons") {
    const addOns = await load<AddOn[]>("/api/admin/add-ons/", access);
    return addOns ? <CatalogManager services={[]} addOns={addOns} categories={[]} canEdit={canEdit} resource="add-ons" /> : unavailable;
  }
  const [services, addOns, categories] = await Promise.all([
    load<Service[]>("/api/admin/services/", access),
    load<AddOn[]>("/api/admin/add-ons/", access),
    load<Category[]>("/api/admin/service-categories/", access),
  ]);
  return services && addOns && categories
    ? <CatalogManager services={services} addOns={addOns} categories={categories} canEdit={canEdit} resource="services" />
    : unavailable;
}
