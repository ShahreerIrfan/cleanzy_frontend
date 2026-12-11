"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { saveProvider, saveVariant } from "./actions";
import { money, zones, type Provider, type Variant } from "./types";

export default function DispatchSettings({ variants, providers, services, canEdit }: {
  variants: Variant[]; providers: Provider[]; services: { id: number; name: string; is_active: boolean }[]; canEdit: boolean;
}) {
  const router = useRouter();
  const [variant, setVariant] = useState<Variant | null | undefined>();
  const [provider, setProvider] = useState<Provider>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      const result = provider ? await saveProvider(provider.id, {
        zones: form.getAll("zones"), cleaning: form.has("cleaning"), truck: form.has("truck"), crew_size: Number(form.get("crew_size")),
        services: form.getAll("services").map(Number),
      }) : await saveVariant(variant?.id ?? null, {
        service: Number(form.get("service")), name: form.get("name"), kind: form.get("kind"), price: form.get("price"),
        payout: form.get("payout") || null, duration_minutes: Number(form.get("duration_minutes")),
        crew_size: Number(form.get("crew_size")), included_km: form.get("included_km"), extra_km_rate: form.get("extra_km_rate"),
        is_active: form.has("is_active"),
      });
      if (result.error) setMessage(result.error);
      else {
        setVariant(undefined); setProvider(undefined);
        setMessage("Settings saved."); router.refresh();
      }
    } catch { setMessage("Settings could not be saved."); }
    finally { setBusy(false); }
  }

  return (
    <details className="booking-config">
      <summary>Packages &amp; provider coverage</summary>
      <div className="booking-config-columns">
        <section id="package-settings"><h3>Package variants</h3>
          {canEdit && <button type="button" className="booking-secondary" onClick={() => {
            setVariant(null); setProvider(undefined); setMessage("");
          }}>Add package</button>}
          <ul>{variants.map(item => <li key={item.id}>
            <span>{item.service_name} · {item.name} · {money(item.price)} · {item.is_active ? "Active" : "Draft"}</span>
            {canEdit && <button type="button" className="dash-link" onClick={() => {
              setVariant(item); setProvider(undefined); setMessage("");
            }}>Edit</button>}
          </li>)}</ul>
        </section>
        <section><h3>Providers</h3><p>Only approved cleaners with a verified background check can receive offers.</p>
          {!providers.length && <p>No cleaner profiles to configure.</p>}
          <ul>{providers.map(item => <li key={item.id}>
            <span>{item.name} · {item.status}</span>
            {canEdit && <button type="button" className="dash-link" onClick={() => {
              setProvider(item); setVariant(undefined); setMessage("");
            }}>Configure</button>}
          </li>)}</ul>
        </section>
      </div>
      {message && <p role="status">{message}</p>}
      {canEdit && (variant !== undefined || provider) && (
        <form className="booking-form" key={provider ? "provider" + provider.id : variant?.id ?? "new"} onSubmit={submit}>
          <h3>{provider ? `Coverage · ${provider.name}` : variant ? "Edit package" : "Add package"}</h3>
          <fieldset disabled={busy}>
            {provider ? <>
              <fieldset className="booking-addons"><legend>GTA coverage</legend>
                {zones.map(([id, label]) => <label className="booking-check" key={id}>
                  <input type="checkbox" name="zones" value={id} defaultChecked={provider.zones.includes(id)} />{label}
                </label>)}</fieldset>
              <label className="booking-check"><input type="checkbox" name="cleaning" defaultChecked={provider.cleaning} />Accepts cleaning jobs</label>
              <label className="booking-check"><input type="checkbox" name="truck" defaultChecked={provider.truck} />Has moving truck</label>
              <fieldset className="booking-addons"><legend>Service skills</legend>
                <p>Leave empty to use the cleaner’s general cleaning or moving capability.</p>
                {services.map(service => <label className="booking-check" key={service.id}>
                  <input type="checkbox" name="services" value={service.id} defaultChecked={provider.services.includes(service.id)} />{service.name}
                </label>)}</fieldset>
              <label>Crew size<input type="number" min={1} max={20} name="crew_size" defaultValue={provider.crew_size} required /></label>
            </> : <>
              <div className="booking-fields">
                <label>Parent service<select name="service" defaultValue={variant?.service ?? ""} required>
                  <option value="">Select service</option>
                  {services.map(service => <option key={service.id} value={service.id}>{service.name}{!service.is_active ? " (inactive)" : ""}</option>)}
                </select></label>
                <label>Package name<input name="name" maxLength={140} defaultValue={variant?.name} required /></label>
                <label>Service type<select name="kind" defaultValue={variant?.kind ?? "cleaning"}>
                  <option value="cleaning">Cleaning</option><option value="moving">Moving with truck</option>
                </select></label>
                <label>Base price (CAD)<input name="price" type="number" min={0} step=".01" defaultValue={variant?.price} required /></label>
                <label>Default payout (CAD)<input name="payout" type="number" min={0} step=".01" defaultValue={variant?.payout ?? ""} /></label>
                <label>Duration (minutes)<input name="duration_minutes" type="number" min={1} max={1440} defaultValue={variant?.duration_minutes} required /></label>
                <label>Crew size<input name="crew_size" type="number" min={1} max={20} defaultValue={variant?.crew_size ?? 1} required /></label>
                <label>Moving distance included (km)<input name="included_km" type="number" min={0} step=".01" defaultValue={variant?.included_km ?? "10"} required /></label>
                <label>Moving extra distance rate (CAD/km)<input name="extra_km_rate" type="number" min={0} step=".01" defaultValue={variant?.extra_km_rate ?? "1"} required /></label>
              </div>
              <label className="booking-check"><input type="checkbox" name="is_active" defaultChecked={variant?.is_active ?? false} />Active</label>
            </>}
            <div className="booking-actions">
              <button className="dashboard-action" type="submit">{busy ? "Saving…" : "Save settings"}</button>
              <button className="booking-secondary" type="button" onClick={() => { setVariant(undefined); setProvider(undefined); }}>Cancel</button>
            </div>
          </fieldset>
        </form>
      )}
    </details>
  );
}
