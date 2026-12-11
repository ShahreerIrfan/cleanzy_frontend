"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import CatalogEditor from "./catalog-editor";
import type { AddOn, Category, Service } from "./types";

const catalogPath = "/dashboard/services";

export default function ServiceEdit({ service, addOns, categories }: {
  service: Service; addOns: AddOn[]; categories: Category[];
}) {
  const router = useRouter();
  const [version, setVersion] = useState(0);
  // The router can keep an inactive edit page in memory. Discard its draft when it is hidden.
  useLayoutEffect(() => () => setVersion(current => current + 1), []);
  return <section className="catalog-section" aria-labelledby="edit-service-title">
    <div className="catalog-editor-heading">
      <Link className="dash-link" href={catalogPath}>← All Services</Link>
      <h1 id="edit-service-title">Edit Service</h1>
      <p>Set up what customers see, the package price and what’s included.</p>
    </div>
    <CatalogEditor key={`${service.id}:${version}`} item={service} resource="services" addOns={addOns} categories={categories}
      close={() => router.push(catalogPath)} saved={() => router.replace(catalogPath)} />
  </section>;
}
