"use client";

import { useState, type FormEvent } from "react";
import { saveCatalogItem } from "./actions";
import FormSection from "./form-section";
import type { Category } from "./types";

export default function CategoryManager({ items, canEdit }: { items: Category[]; canEdit: boolean }) {
  const [editing, setEditing] = useState<Category | null | undefined>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      const imageInput = fields.get("image");
      const imageFile = imageInput instanceof File && imageInput.size > 0 ? imageInput : undefined;
      const result = await saveCatalogItem("service-categories", editing?.id ?? null, {
        name: String(fields.get("name")).trim(), description: String(fields.get("description")).trim(), is_active: fields.has("active"),
      }, imageFile);
      if (result.error) setMessage(result.error);
      else { setEditing(undefined); setMessage("Category saved."); }
    } catch {
      setMessage("Category could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="catalog-section">
      <div className="catalog-toolbar">
        <div><h1>Service Categories</h1><p>Organize the catalog customers can browse and book.</p></div>
        {canEdit && editing === undefined && <button type="button" className="dashboard-action" onClick={() => {
          setEditing(null); setMessage("");
        }}>Add category</button>}
      </div>
      {message && <p className="catalog-notice" role="status">{message}</p>}
      {editing !== undefined && <form key={editing?.id ?? "new"} className="catalog-editor" onSubmit={submit}>
        <fieldset disabled={busy}>
          <FormSection title={editing ? "Edit category" : "New category"} icon="services" tone="blue">
            <div className="catalog-fields">
              <label>Name<input name="name" defaultValue={editing?.name} maxLength={120} required /></label>
              <label className="catalog-check"><input type="checkbox" name="active" defaultChecked={editing?.is_active ?? true} />Active</label>
              <label className="catalog-full">Description<textarea name="description" defaultValue={editing?.description} maxLength={2000} rows={3} /></label>
              <label className="catalog-full">
                Category image
                <input type="file" name="image" accept="image/*" />
              </label>
              {(editing as (Category & { image_url?: string | null }) | null)?.image_url && (
                <div className="catalog-full">
                  <img
                    src={(editing as Category & { image_url?: string | null }).image_url!}
                    alt={editing?.name ?? "Category"}
                    style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 8, border: "1px solid #e2e8f0" }}
                  />
                </div>
              )}
            </div>
          </FormSection>
          <div className="catalog-form-actions">
            <button className="dashboard-action" type="submit">{busy ? "Saving…" : "Save category"}</button>
            <button className="catalog-secondary" type="button" onClick={() => setEditing(undefined)}>Cancel</button>
          </div>
        </fieldset>
      </form>}
      <div className="dash-table-scroll catalog-table" role="region" aria-label="Service categories" tabIndex={0}>
        <table>
          <thead><tr><th scope="col">Category</th><th scope="col">Description</th><th scope="col">Services</th><th scope="col">Status</th>
            {canEdit && <th scope="col">Actions</th>}</tr></thead>
          <tbody>{items.map(item => <tr key={item.id}>
            <th scope="row">{item.name}</th><td>{item.description || "—"}</td>
            <td>{(item as Category & { services_count?: number }).services_count ?? 0}</td>
            <td><span className="catalog-status" data-active={item.is_active}>{item.is_active ? "Active" : "Inactive"}</span></td>
            {canEdit && <td><button className="dash-link" type="button" aria-label={`Edit ${item.name}`} onClick={() => {
              setEditing(item); setMessage("");
            }}>Edit</button></td>}
          </tr>)}
          {!items.length && <tr><td colSpan={canEdit ? 5 : 4}>No service categories yet.</td></tr>}</tbody>
        </table>
      </div>
    </section>
  );
}
