import { useState } from "react";
import type { Service } from "./types";

const lines = (value: FormDataEntryValue | null) => String(value ?? "").split(/\r?\n/).map(line => line.trim()).filter(Boolean);

export function serviceDetails(form: FormData) {
  const maximum = String(form.get("duration_max_minutes") ?? "");
  const items = form.getAll("checklist_items");
  return {
    summary: String(form.get("summary") ?? "").trim(),
    duration_max_minutes: maximum ? Number(maximum) : null,
    checklist: form.getAll("checklist_title").map((title, index) => ({
      title: String(title).trim(), items: lines(items[index]),
    })),
  };
}

export default function ServiceDetailFields({ service }: { service: Service | null }) {
  const firstSection = service?.checklist?.[0];
  const [items, setItems] = useState<string[]>(() =>
    firstSection?.items?.length ? firstSection.items : [""]
  );

  const updateItem = (itemIndex: number, value: string) => {
    setItems(current => current.map((item, idx) => (idx === itemIndex ? value : item)));
  };

  const addItem = () => {
    setItems(current => [...current, ""]);
  };

  const removeItem = (itemIndex: number) => {
    setItems(current => current.filter((_, idx) => idx !== itemIndex));
  };

  return (
    <>
      <div className="catalog-options">
        <fieldset className="catalog-option">
          <legend>Service checklist</legend>
          <div className="catalog-fields">
            <input type="hidden" name="checklist_title" value={firstSection?.title ?? "Included"} />

            <div className="catalog-full space-y-2">
              <span className="block text-sm font-medium">Included tasks</span>
              <input
                type="hidden"
                name="checklist_items"
                value={items.map(i => i.trim()).filter(Boolean).join("\n")}
              />
              <div className="space-y-2">
                {items.map((item, itemIdx) => (
                  <div key={itemIdx} className="flex items-center gap-2">
                    <input
                      type="text"
                      required={itemIdx === 0}
                      maxLength={200}
                      placeholder={`Checkpoint ${itemIdx + 1}`}
                      value={item}
                      onChange={e => updateItem(itemIdx, e.target.value)}
                      className="flex-1"
                    />
                    {items.length > 1 && (
                      <button
                        type="button"
                        className="dash-link shrink-0"
                        onClick={() => removeItem(itemIdx)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" className="catalog-secondary" onClick={addItem}>
                + Add more
              </button>
            </div>
          </div>
        </fieldset>
      </div>
    </>
  );
}
