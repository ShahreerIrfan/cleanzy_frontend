import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Service } from "./types";

export const maxGalleryImages = 6;
export const maxUploadBytes = 4 * 1024 * 1024;

export default function GalleryField({ existing = [], pendingImages, removed, setImages, toggleRemoved }: {
  existing?: Service["gallery"];
  pendingImages: File[];
  removed: number[];
  setImages: (files: File[]) => void;
  toggleRemoved: (id: number) => void;
}) {
  const [previews, setPreviews] = useState<{ file: File; url: string }[]>([]);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const count = existing.length - removed.length + pendingImages.length;
  useEffect(() => {
    const list = pendingImages.map(file => ({ file, url: URL.createObjectURL(file) }));
    const frame = requestAnimationFrame(() => setPreviews(list));
    return () => {
      cancelAnimationFrame(frame);
      list.forEach(item => URL.revokeObjectURL(item.url));
    };
  }, [pendingImages]);

  return (
    <>
      <div className="catalog-cover">
        <div>
          <label className="catalog-upload-label">Gallery photos ({count}/{maxGalleryImages})
            <input ref={input} type="file" aria-label="Gallery photos" accept="image/jpeg,image/png,image/webp" multiple
              disabled={count >= maxGalleryImages} onChange={event => {
                const selected = Array.from(event.target.files ?? []);
                if (input.current) input.current.value = "";
                if (!selected.length) return;
                const next = [...pendingImages, ...selected];
                if (existing.length - removed.length + next.length > maxGalleryImages) {
                  setError("Choose no more than six gallery photos in total.");
                } else if (next.some(file => file.size > maxUploadBytes || !["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
                  setError("Choose JPEG, PNG or WebP files up to 4 MB.");
                } else {
                  setImages(next);
                  setError("");
                }
              }} />
          </label>
          <p>Cover photo is separate. Save up to 4 MB of new files at once.</p>
        </div>
      </div>
      {error && <p role="alert" className="catalog-error">{error}</p>}
      {(existing.length > 0 || previews.length > 0) && <ul className="catalog-gallery-grid">
        {existing.map((item, index) => {
          const deleted = removed.includes(item.id);
          return <li key={item.id}>
            <div className="catalog-gallery-preview" data-removed={deleted}>
              <Image src={item.url} alt={`Gallery photo ${index + 1}`} fill sizes="160px" unoptimized referrerPolicy="no-referrer" />
            </div>
            <button type="button" className="dash-link" disabled={deleted && count >= maxGalleryImages}
              onClick={() => { toggleRemoved(item.id); setError(""); }}>{deleted ? "Undo removal" : "Remove"}</button>
          </li>;
        })}
        {previews.map(({ file, url }) => <li key={url}>
          <div className="catalog-gallery-preview"><Image src={url} alt={file.name} fill sizes="160px" unoptimized /></div>
          <button type="button" className="dash-link" onClick={() => {
            setImages(pendingImages.filter(item => item !== file)); setError("");
          }}>Remove</button>
        </li>)}
      </ul>}
    </>
  );
}
