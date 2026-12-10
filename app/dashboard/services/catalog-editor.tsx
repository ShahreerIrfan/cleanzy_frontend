"use client";

import { useState, type FormEvent } from "react";
import { saveCatalogItem } from "./actions";
import ServiceDetailFields, { serviceDetails } from "./service-detail-fields";
import { formatPrice, type AddOn, type Resource, type Service } from "./types";

type Option = { add_on: number; price_override: string; duration_override_minutes: string; is_active: boolean };

export default function CatalogEditor({ resource, item, addOns, close, saved }: {
  resource: Resource; item: Service | AddOn | null; addOns: AddOn[];
  close: () => void; saved: () => void;
}) {
  const service = item && "options" in item ? item : null;
  const packageMode = resource === "services";
  const [slug, setSlug] = useState(item?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(item));
  const [options, setOptions] = useState<Option[]>(service?.options.map(option => ({
    add_on: option.add_on, price_override: option.price_override ?? "",
    duration_override_minutes: option.duration_override_minutes?.toString() ?? "", is_active: option.is_active,
  })) ?? []);
  const [selected, setSelected] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const available = addOns.filter(addOn => !options.some(option => option.add_on === addOn.id));

  function changeOption(id: number, patch: Partial<Option>) {
    setOptions(current => current.map(option => option.add_on === id ? { ...option, ...patch } : option));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const details = {
      name: String(fields.get("name")).trim(),
      description: String(fields.get("description")).trim(), is_active: fields.has("active"),
    };
    const price = String(fields.get("price"));
    const duration = Number(fields.get("duration"));
    const payload = packageMode ? {
      ...details, ...serviceDetails(fields), base_price: price, duration_minutes: duration,
      options: options.map(option => ({
        ...option, price_override: option.price_override || null,
        duration_override_minutes: option.duration_override_minutes === "" ? null : Number(option.duration_override_minutes),
      })),
    } : { ...details, slug, default_price: price, default_duration_minutes: duration };
    setPending(true);
    setError("");
    try {
      const result = await saveCatalogItem(resource, item?.id ?? null, payload);
      if (result.error) setError(result.error);
      else saved();
    } catch {
      setError("The item could not be saved. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="catalog-editor" onSubmit={submit}>
      <h2>{item ? "Edit" : "Add"} {packageMode ? "Service" : "Add-on"}</h2>
      <fieldset disabled={pending}>
        <div className="catalog-fields">
          <label>Name<input name="name" defaultValue={item?.name} required maxLength={120}
            onChange={event => {
              if (!packageMode && !slugEdited) setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
            }} /></label>
          {!packageMode && <label>Slug<input name="slug" value={slug} pattern="[a-z0-9_-]+" maxLength={120} required
            onChange={event => { setSlugEdited(true); setSlug(event.target.value); }} /></label>}
          <label>Price (CAD)<input name="price" type="number" min="0" max="9999999.99" step="0.01" required
            defaultValue={service?.base_price ?? (item && "default_price" in item ? item.default_price : undefined)} /></label>
          <label>Duration (minutes)<input name="duration" type="number" min={packageMode ? 1 : 0} max="2147483647" step="1" required
            defaultValue={service?.duration_minutes ?? (item && "default_duration_minutes" in item ? item.default_duration_minutes : undefined)} /></label>
          <label className="catalog-full">Description<textarea name="description" defaultValue={item?.description} maxLength={2000} rows={3} /></label>
        </div>
        <label className="catalog-check"><input type="checkbox" name="active" defaultChecked={item?.is_active ?? true} />Active</label>
        {packageMode && <ServiceDetailFields service={service} />}
        {packageMode && <div className="catalog-options">
          <h3>Package add-ons</h3>
          <p>Leave overrides blank to use the add-on’s defaults.</p>
          {options.map(option => {
            const addOn = addOns.find(entry => entry.id === option.add_on);
            return (
              <fieldset key={option.add_on} className="catalog-option">
                <legend>{addOn?.name ?? "Add-on"} {addOn && !addOn.is_active ? "(globally inactive)" : ""}</legend>
                <div className="catalog-fields">
                  <label>Price override (CAD)<input type="number" min="0" max="9999999.99" step="0.01"
                    value={option.price_override} placeholder={addOn ? formatPrice(addOn.default_price) : ""}
                    onChange={event => changeOption(option.add_on, { price_override: event.target.value })} /></label>
                  <label>Duration override (minutes)<input type="number" min="0" max="2147483647" step="1"
                    value={option.duration_override_minutes} placeholder={addOn?.default_duration_minutes.toString()}
                    onChange={event => changeOption(option.add_on, { duration_override_minutes: event.target.value })} /></label>
                </div>
                <div className="catalog-form-actions">
                  <label className="catalog-check"><input type="checkbox" checked={option.is_active}
                    onChange={event => changeOption(option.add_on, { is_active: event.target.checked })} />Active for this service</label>
                  <button type="button" className="dash-link" onClick={() => setOptions(current => current.filter(entry => entry.add_on !== option.add_on))}>Remove</button>
                </div>
              </fieldset>
            );
          })}
          <div className="catalog-form-actions">
            <select aria-label="Add-on to attach" value={selected} onChange={event => setSelected(event.target.value)}>
              <option value="">Select an add-on</option>
              {available.map(addOn => <option value={addOn.id} key={addOn.id}>{addOn.name}</option>)}
            </select>
            <button className="catalog-secondary" type="button" disabled={!selected || options.length >= 40} onClick={() => {
              setOptions(current => [...current, {
                add_on: Number(selected), price_override: "", duration_override_minutes: "", is_active: true,
              }]);
              setSelected("");
            }}>Attach Add-on</button>
          </div>
        </div>}
        {error && <p role="alert" className="catalog-error">{error}</p>}
        <div className="catalog-form-actions">
          <button className="dashboard-action" type="submit">{pending ? "Saving…" : "Save changes"}</button>
          <button className="catalog-secondary" type="button" onClick={close}>Cancel</button>
        </div>
      </fieldset>
    </form>
  );
}
