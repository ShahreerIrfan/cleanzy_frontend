"use client";

import { useState } from "react";
import CatalogEditor from "./catalog-editor";
import { formatPrice, type AddOn, type Category, type Service } from "./types";

export default function CatalogManager({ services, addOns, categories, canEdit, resource }: {
  services: Service[]; addOns: AddOn[]; categories: Category[]; canEdit: boolean; resource: "services" | "add-ons";
}) {
  const [editor, setEditor] = useState<Service | AddOn | null | undefined>();
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("");
  const packageMode = resource === "services";
  const items = packageMode ? services.filter(service => !filter || String(service.category ?? "") === filter) : addOns;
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
          {packageMode && <div className="catalog-filter"><label>Category <select value={filter} onChange={event => setFilter(event.target.value)}>
            <option value="">All categories</option>{categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select></label></div>}
          <div className="dash-table-scroll catalog-table" role="region" aria-label="Catalog table" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">Name</th>{packageMode && <th scope="col">Category</th>}
                <th scope="col">Price (CAD)</th><th scope="col">Duration</th>
                {packageMode && <th scope="col">Add-ons</th>}
                <th scope="col">Status</th>{canEdit && <th scope="col">Actions</th>}</tr></thead>
              <tbody>
                {items.map(item => {
                  const service = "options" in item ? item : null;
                  return <tr key={item.id}>
                    <th scope="row">{item.name}</th>
                    {service && <td>{categories.find(category => category.id === service.category)?.name ?? "Unassigned"}</td>}
                    <td>{formatPrice("base_price" in item ? item.base_price : item.default_price)}</td>
                    <td>{"duration_minutes" in item ? (item.duration_max_minutes && item.duration_max_minutes !== item.duration_minutes
                      ? `${item.duration_minutes}–${item.duration_max_minutes}` : item.duration_minutes) : item.default_duration_minutes} min</td>
                    {service && <td>{service.options.length}</td>}
                    <td><span className="catalog-status" data-active={item.is_active}>{item.is_active ? "Active" : "Inactive"}</span></td>
                    {canEdit && <td><button type="button" className="dash-link" aria-label={`Edit ${item.name}`}
                      onClick={() => { setEditor(item); setNotice(""); }}>Edit</button></td>}
                  </tr>;
                })}
                {!items.length && <tr><td colSpan={(packageMode ? 6 : 4) + Number(canEdit)}>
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
