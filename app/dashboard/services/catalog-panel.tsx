import { djangoRequest } from "../../auth-session";
import CatalogManager from "./catalog-manager";
import type { AddOn, Service } from "./types";

export default async function CatalogPanel({ access, canEdit }: { access: string; canEdit: boolean }) {
  let data: { services: Service[]; addOns: AddOn[] } | undefined;
  try {
    const [services, addOns] = await Promise.all([
      djangoRequest("/api/admin/services/", { access }),
      djangoRequest("/api/admin/add-ons/", { access }),
    ]);
    if (services.ok && addOns.ok) {
      data = { services: await services.json(), addOns: await addOns.json() };
    }
  } catch {
    // Show a catalog-specific error inside the admin shell.
  }
  return (
    <>
      <header className="dash-intro"><div><h1>Services &amp; Pricing</h1>
        <p>Manage cleaning packages, add-ons, CAD pricing and estimated durations.</p></div></header>
      {data ? <CatalogManager {...data} canEdit={canEdit} /> : (
        <p className="catalog-notice" role="alert">The catalog could not be loaded. Reload this page to try again.</p>
      )}
    </>
  );
}
