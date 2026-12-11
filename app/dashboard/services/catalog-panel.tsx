import { notFound, redirect } from "next/navigation";
import { djangoRequest } from "../../auth-session";
import CatalogManager from "./catalog-manager";
import CategoryManager from "./category-manager";
import ServiceEdit from "./service-edit";
import type { AddOn, CatalogView, Category, Service } from "./types";

async function load<T>(path: string, access: string): Promise<T | null> {
  try {
    const response = await djangoRequest(path, { access });
    return response.ok ? await response.json() as T : null;
  } catch {
    return null;
  }
}

export default async function CatalogPanel({ access, canEdit, view, editSlug }: {
  access: string; canEdit: boolean; view: CatalogView; editSlug?: string;
}) {
  const unavailable = <p className="catalog-notice" role="alert">The catalog could not be loaded. Reload this page to try again.</p>;
  if (editSlug !== undefined && !canEdit) redirect("/dashboard/services");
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
  if (!services || !addOns || !categories) return unavailable;
  if (editSlug !== undefined) {
    const service = services.find(item => item.slug === editSlug);
    if (!service) notFound();
    return <ServiceEdit service={service} addOns={addOns} categories={categories} />;
  }
  return <CatalogManager services={services} addOns={addOns} categories={categories} canEdit={canEdit} resource="services" />;
}
