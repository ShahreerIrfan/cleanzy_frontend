import { useState } from "react";
import type { Service } from "./types";

const lines = (value: FormDataEntryValue | null) => String(value ?? "").split(/\r?\n/).map(line => line.trim()).filter(Boolean);

export function serviceDetails(form: FormData) {
  const maximum = String(form.get("duration_max_minutes") ?? "");
  const items = form.getAll("checklist_items");
  return {
    summary: String(form.get("summary") ?? "").trim(),
    duration_max_minutes: maximum ? Number(maximum) : null,
    exclusions: lines(form.get("exclusions")),
    checklist: form.getAll("checklist_title").map((title, index) => ({
      title: String(title).trim(), items: lines(items[index]),
    })),
  };
}

export default function ServiceDetailFields({ service }: { service: Service | null }) {
  const [sections, setSections] = useState(() => (service?.checklist ?? []).map((section, id) => ({ ...section, id })));
  const [nextId, setNextId] = useState(sections.length);
  return (
    <>
      <div className="catalog-fields">
        <label className="catalog-full">Exclusions (one per line)
          <textarea name="exclusions" rows={3} maxLength={2400} defaultValue={service?.exclusions?.join("\n")} />
        </label>
      </div>
      <div className="catalog-options">
        {sections.map(({ id, title, items }, index) => (
          <fieldset className="catalog-option" key={id}>
            <legend>Section {index + 1}</legend>
            <div className="catalog-fields">
              <label>Section title<input name="checklist_title" required maxLength={80} defaultValue={title} /></label>
              <label>Included tasks (one per line)<textarea name="checklist_items" rows={3} required
                maxLength={2400} defaultValue={items.join("\n")} /></label>
            </div>
            <button className="dash-link" type="button" onClick={() => setSections(current => current.filter(section => section.id !== id))}>Remove section</button>
          </fieldset>
        ))}
        <button type="button" className="catalog-secondary catalog-form-actions" disabled={sections.length >= 12}
          onClick={() => {
            setSections(current => [...current, { id: nextId, title: "", items: [] }]);
            setNextId(current => current + 1);
          }}>Add checklist section</button>
      </div>
    </>
  );
}
