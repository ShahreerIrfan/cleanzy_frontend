"use client";

import { useState } from "react";
import CatalogEditor from "./catalog-editor";
import { formatPrice, type AddOn, type Resource, type Service } from "./types";

export default function CatalogManager({ services, addOns, canEdit }: {
  services: Service[]; addOns: AddOn[]; canEdit: boolean;
}) {
  const [resource, setResource] = useState<Resource>("services");
  const [editor, setEditor] = useState<Service | AddOn | null | undefined>();
  const [notice, setNotice] = useState("");
  const items = resource === "services" ? services : addOns;
  return (
    <section className="catalog-section" aria-label="Service catalog">
      <div className="catalog-toolbar">
        <div className="catalog-tabs" role="group" aria-label="Catalog type">
          <button type="button" aria-pressed={resource === "services"} onClick={() => {
            setResource("services"); setEditor(undefined); setNotice("");
          }}>Services</button>
          <button type="button" aria-pressed={resource === "add-ons"} onClick={() => {
            setResource("add-ons"); setEditor(undefined); setNotice("");
          }}>Add-ons</button>
        </div>
        {canEdit && editor === undefined && (
          <button className="dashboard-action" type="button" onClick={() => {
            setEditor(null); setNotice("");
          }}>{resource === "services" ? "Add Service" : "Add Add-on"}</button>
        )}
      </div>
      {notice && <p className="catalog-notice" role="status">{notice}</p>}
      {!canEdit && <p className="catalog-notice">Your role has read-only access.</p>}
      {editor !== undefined && canEdit && <CatalogEditor key={editor?.id ?? "new"} item={editor}
        resource={resource} addOns={addOns} close={() => setEditor(undefined)}
        saved={() => { setEditor(undefined); setNotice("Saved to the catalog."); }} />}
      <div className="dash-table-scroll catalog-table" role="region" aria-label="Catalog table" tabIndex={0}>
        <table>
          <thead><tr><th scope="col">Name</th><th scope="col">Price (CAD)</th><th scope="col">Duration</th>
            {resource === "services" && <th scope="col">Add-ons</th>}
            <th scope="col">Status</th>{canEdit && <th scope="col">Actions</th>}</tr></thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <th scope="row">{item.name}</th>
                <td>{formatPrice("base_price" in item ? item.base_price : item.default_price)}</td>
                <td>{"duration_minutes" in item ? (item.duration_max_minutes && item.duration_max_minutes !== item.duration_minutes ? `${item.duration_minutes}–${item.duration_max_minutes}` : item.duration_minutes) : item.default_duration_minutes} min</td>
                {"options" in item && <td>{item.options.length}</td>}
                <td><span className="catalog-status" data-active={item.is_active}>{item.is_active ? "Active" : "Inactive"}</span></td>
                {canEdit && <td><button type="button" className="dash-link" aria-label={`Edit ${item.name}`}
                  onClick={() => { setEditor(item); setNotice(""); }}>Edit</button></td>}
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={(resource === "services" ? 5 : 4) + Number(canEdit)}>
              {resource === "services" ? "No services yet." : "No add-ons yet."}
            </td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
