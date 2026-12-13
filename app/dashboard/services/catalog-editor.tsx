"use client";

import { useState, type FormEvent } from "react";
import { saveCatalogItem } from "./actions";
import GalleryField, { maxUploadBytes } from "./gallery-field";
import CoverField from "./cover-field";
import FormSection from "./form-section";
import ServiceDetailFields, { serviceDetails } from "./service-detail-fields";
import RichTextEditor from "./rich-text-editor";
import { formatPrice, type AddOn, type Category, type Service } from "./types";

type Option = { add_on: number; price_override: string; duration_override_minutes: string; is_active: boolean };

export default function CatalogEditor({ resource, item, addOns, categories, close, saved }: {
  resource: "services" | "add-ons"; item: Service | AddOn | null; addOns: AddOn[]; categories: Category[];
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
  const [gallery, setGallery] = useState<File[]>([]);
  const [removed, setRemoved] = useState<number[]>([]);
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
      ...details, ...serviceDetails(fields), category: fields.get("category") ? Number(fields.get("category")) : null, remove_image: fields.has("remove_image"), remove_gallery: removed, base_price: price, duration_minutes: duration,
      options: options.map(option => ({
        add_on: option.add_on,
        price_override: option.price_override || null,
        duration_override_minutes: option.duration_override_minutes === "" ? null : Number(option.duration_override_minutes),
        is_active: option.is_active,
      })),
    } : { ...details, slug, default_price: price, default_duration_minutes: duration };
    const file = fields.get("image");
    const cover = file instanceof File && file.size ? file : undefined;
    if ((cover?.size ?? 0) + gallery.reduce((sum, photo) => sum + photo.size, 0) > maxUploadBytes) {
      setError("Save up to 4 MB of new images at once. Upload remaining photos in a second edit.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const result = await saveCatalogItem(resource, item?.id ?? null, payload, cover, gallery);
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

      <fieldset className="catalog-editor-stack" disabled={pending}>
        <FormSection title="Basic information" description="The name and description shown in the catalog." icon="services" tone="mint">
        <div className="catalog-fields">
          <label>Name<input name="name" defaultValue={item?.name} required maxLength={120}
            onChange={event => {
              if (!packageMode && !slugEdited) setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
            }} /></label>
          {!packageMode && <label>Slug<input name="slug" value={slug} pattern="[a-z0-9_-]+" maxLength={120} required
            onChange={event => { setSlugEdited(true); setSlug(event.target.value); }} /></label>}
          {packageMode && <label>Short summary<input name="summary" maxLength={240} defaultValue={service?.summary} placeholder="A short overview for the service card" /></label>}
          {packageMode ? (
            <div className="catalog-full">
              <span className="block text-sm font-medium mb-1.5">Description</span>
              <RichTextEditor name="description" defaultValue={item?.description ?? ""} />
            </div>
          ) : (
            <label className="catalog-full">Description<textarea name="description" defaultValue={item?.description}
              placeholder="Describe what customers can expect" maxLength={2000} rows={4} /></label>
          )}
        </div>
        </FormSection>
        {packageMode && <FormSection title="Organization" description="Assign the service to a catalog category." icon="settings" tone="blue">
          <div className="catalog-fields">
            <label>Service category<select name="category" required={!service} defaultValue={service?.category ?? ""}>
              <option value="">Select a category</option>
              {categories.filter(category => category.is_active || category.id === service?.category).map(category =>
                <option key={category.id} value={category.id}>{category.name}{!category.is_active ? " (inactive)" : ""}</option>)}
            </select></label>
            <label className="catalog-check"><input type="checkbox" name="active" defaultChecked={item?.is_active ?? true} />Active in the catalog</label>
          </div>
        </FormSection>}
        <FormSection title="Pricing & duration" description="Set the base CAD price and estimated time." icon="coins" tone="teal">
        <div className="catalog-fields catalog-three">
          <label>Price (CAD)<input name="price" type="number" min="0" max="9999999.99" step="0.01" required
            defaultValue={service?.base_price ?? (item && "default_price" in item ? item.default_price : undefined)} /></label>
          <label>{packageMode ? "Minimum duration (minutes)" : "Duration (minutes)"}<input name="duration" type="number" min={packageMode ? 1 : 0} max="2147483647" step="1" required
            defaultValue={service?.duration_minutes ?? (item && "default_duration_minutes" in item ? item.default_duration_minutes : undefined)} /></label>
          {packageMode && <label>Maximum duration (minutes)<input name="duration_max_minutes" type="number" min={1}
            max={2147483647} step={1} defaultValue={service?.duration_max_minutes ?? undefined} /></label>}
        </div>
        {!packageMode && <label className="catalog-check"><input type="checkbox" name="active" defaultChecked={item?.is_active ?? true} />Active</label>}
        </FormSection>
        {packageMode && <>
          <FormSection title="Cover image" description="Upload a photo from your computer." icon="home" tone="mint">
            <CoverField existing={service?.image_url} name={service?.name} />
          </FormSection>
          <FormSection title="Image gallery" description="Add up to six photos for the Service Details page." icon="home" tone="teal">
            <GalleryField existing={service?.gallery} pendingImages={gallery} removed={removed} setImages={setGallery}
              toggleRemoved={id => setRemoved(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])} />
          </FormSection>
          <FormSection title="Service checklist" description="Define what the service includes and excludes." icon="calendar-check" tone="blue">
            <ServiceDetailFields service={service} />
          </FormSection>
        </>}
        {packageMode && <FormSection title="Package add-ons" description="Use default pricing or set overrides for this service." icon="services" tone="teal">
          <div className="catalog-options">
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
        </div></FormSection>}
        {error && <p role="alert" className="catalog-error">{error}</p>}
        <div className="catalog-form-actions">
          <button className="dashboard-action" type="submit">{pending ? "Saving…" : "Save changes"}</button>
          <button className="catalog-secondary" type="button" onClick={close}>Cancel</button>
        </div>
      </fieldset>
    </form>
  );
}
