"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import ServiceGallery from "../../services/service-gallery";
import DashboardIcon from "../components/dashboard-icon";
import CatalogEditor from "./catalog-editor";
import { formatPrice, type AddOn, type Category, type Service } from "./types";

export default function CatalogManager({ services, addOns, categories, canEdit, resource }: {
  services: Service[]; addOns: AddOn[]; categories: Category[]; canEdit: boolean; resource: "services" | "add-ons";
}) {
  const [editor, setEditor] = useState<AddOn | null | undefined>();
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("");
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState<Service>();
  const packageMode = resource === "services";
  const active = services.filter(service => service.is_active && categories.find(category => category.id === service.category)?.is_active !== false).length;
  const matches = query.trim().toLowerCase();
  const items = packageMode ? services.filter(service => {
    const category = categories.find(item => item.id === service.category);
    const isActive = service.is_active && category?.is_active !== false;
    return (!filter || String(service.category ?? "") === filter)
      && (!status || isActive === (status === "active"))
      && (!matches || [service.name, service.slug, String(service.id)].some(value => value.toLowerCase().includes(matches)));
  }) : addOns;

  if (preview) {
    const published = preview.is_active && categories.find(category => category.id === preview.category)?.is_active !== false;
    return (
      <section className="catalog-section">
        <button type="button" className="dash-link" onClick={() => setPreview(undefined)}>← All Services</button>
        <div className="catalog-toolbar">
          <div><h1>{preview.name}</h1><p>Service preview · {preview.gallery?.length ?? 0} gallery photos</p></div>
          {published && <Link className="dash-link" href={`/services/${preview.slug}`}>Open public details</Link>}
        </div>
        <ServiceGallery title={preview.name} gallery={preview.gallery ?? []} cover={preview.image_url} />
        {!preview.image_url && !preview.gallery?.length && <p className="catalog-notice">No photos uploaded yet.</p>}
        {preview.summary && <p>{preview.summary}</p>}
        {preview.description && preview.description !== preview.summary && <p>{preview.description}</p>}
      </section>
    );
  }
  return (
    <section className="catalog-section" aria-label="Service catalog">
      {editor !== undefined && canEdit ? (
        <>
          <div className="catalog-editor-heading">
            <button type="button" className="dash-link" onClick={() => setEditor(undefined)}>
              ← {packageMode ? "All Services" : "All Add-ons"}
            </button>
            <h1>{editor ? "Edit" : "Add New"} {packageMode ? "Service" : "Add-on"}</h1>
            <p>{packageMode ? "Set up what customers see, the package price and what’s included." : "Set a price and duration for an optional extra."}</p>
          </div>
          <CatalogEditor key={editor?.id ?? "new"} item={editor} resource={resource}
            addOns={addOns} categories={categories} close={() => setEditor(undefined)}
            saved={() => { setEditor(undefined); setNotice("Saved to the catalog."); }} />
        </>
      ) : (
        <>
          <div className="catalog-toolbar">
            <div><h1>{packageMode ? "All Services" : "Add-ons"}</h1>
              <p>{packageMode ? "Manage the Cleenzy service catalog and its customer-facing details." : "Manage optional extras and their default pricing."}</p></div>
            {canEdit && <button className="dashboard-action" type="button" onClick={() => {
              setEditor(null); setNotice("");
            }}>+ {packageMode ? "Add Service" : "Add Add-on"}</button>}
          </div>
          {notice && <p className="catalog-notice" role="status">{notice}</p>}
          {!canEdit && <p className="catalog-notice">Your role has read-only access.</p>}
          {packageMode && <>
            <dl className="catalog-stats">
              <div><dt>Total services</dt><dd>{services.length}</dd></div>
              <div><dt>Active</dt><dd>{active}</dd></div>
              <div><dt>Inactive</dt><dd>{services.length - active}</dd></div>
              <div><dt>Categories</dt><dd>{categories.length}</dd></div>
            </dl>
            <div className="catalog-filter catalog-list-filters">
              <label className="catalog-search"><DashboardIcon name="search" /><span className="sr-only">Search services</span>
                <input type="search" placeholder="Search by service name or ID…" value={query} onChange={event => setQuery(event.target.value)} />
              </label>
              <label><span className="sr-only">Status</span><select value={status} onChange={event => setStatus(event.target.value)}>
                <option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option>
              </select></label>
              <label><span className="sr-only">Category</span><select value={filter} onChange={event => setFilter(event.target.value)}>
            <option value="">All categories</option>{categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select></label></div></>}
          <div className="dash-table-scroll catalog-table" role="region" aria-label="Catalog table" tabIndex={0}>
            <table>
              <thead><tr>{packageMode && <th scope="col">#</th>}<th scope="col">{packageMode ? "Service" : "Name"}</th>{packageMode && <th scope="col">Category</th>}
                <th scope="col">Price (CAD)</th><th scope="col">Duration</th>
                {packageMode && <th scope="col">Add-ons</th>}
                <th scope="col">Status</th>{(packageMode || canEdit) && <th scope="col">Actions</th>}</tr></thead>
              <tbody>
                {items.map((item, index) => {
                  const service = "options" in item ? item : null;
                  const category = categories.find(entry => entry.id === service?.category);
                  const image = service?.image_url;
                  const active = item.is_active && category?.is_active !== false;
                  return <tr key={item.id}>
                    {service && <td>{index + 1}</td>}
                    <th scope="row">{service ? <div className="catalog-service-cell">
                      <span className="catalog-list-thumb">{image
                        ? <Image src={image} alt="" fill unoptimized sizes="52px" referrerPolicy="no-referrer" />
                        : <DashboardIcon name="services" />}</span>
                      <span><button type="button" onClick={() => setPreview(service)} className="catalog-service-name">{item.name}</button>
                        <small>#{item.id}{service.gallery?.length ? " · " + service.gallery.length + " photos" : ""}</small></span>
                    </div> : item.name}</th>
                    {service && <td>{category?.name ?? "Unassigned"}</td>}
                    <td>{formatPrice("base_price" in item ? item.base_price : item.default_price)}</td>
                    <td>{"duration_minutes" in item ? (item.duration_max_minutes && item.duration_max_minutes !== item.duration_minutes
                      ? `${item.duration_minutes}–${item.duration_max_minutes}` : item.duration_minutes) : item.default_duration_minutes} min</td>
                    {service && <td>{service.options.length}</td>}
                    <td><span className="catalog-status" data-active={active}>{active ? "Active" : "Inactive"}</span></td>
                    {(service || canEdit) && <td><div className="catalog-row-actions">
                      {service && <button type="button" className="dash-link" onClick={() => setPreview(service)}>View</button>}
                      {canEdit && ("options" in item
                        ? <Link href={`/dashboard/services/${encodeURIComponent(item.slug)}/edit`}
                          className="dash-link" aria-label={`Edit ${item.name}`}>Edit</Link>
                        : <button type="button" className="dash-link" aria-label={`Edit ${item.name}`}
                          onClick={() => { setEditor(item); setNotice(""); }}>Edit</button>)}</div></td>}
                  </tr>;
                })}
                {!items.length && <tr><td colSpan={packageMode ? 8 : 4 + Number(canEdit)}>
                  {packageMode ? "No matching services." : "No add-ons yet."}
                </td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
