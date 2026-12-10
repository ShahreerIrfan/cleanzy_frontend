"use client";

import Image from "next/image";
import { useState } from "react";
import "./service-gallery.css";

export default function ServiceGallery({ title, gallery, cover }: {
  title: string; gallery: { id: number; url: string }[]; cover?: string;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const photos = gallery.length ? gallery : cover ? [{ id: 0, url: cover }] : [];
  const current = photos.find(photo => photo.id === selected) ?? photos[0];

  if (!current) return null;
  return (
    <section className="service-gallery" aria-label={`${title} image gallery`}>
      <div className="service-gallery-feature">
        <Image src={current.url} alt={`${title} · photo ${photos.indexOf(current) + 1}`}
          fill sizes="(max-width: 700px) 100vw, 880px" unoptimized referrerPolicy="no-referrer" />
      </div>
      {photos.length > 1 && (
        <div className="service-gallery-thumbs">
          {photos.map((photo, index) => <button type="button" key={photo.id}
            aria-pressed={photo.id === current.id} aria-label={`Show photo ${index + 1}`} onClick={() => setSelected(photo.id)}>
            <Image src={photo.url} alt="" fill sizes="110px" unoptimized referrerPolicy="no-referrer" />
          </button>)}
        </div>
      )}
    </section>
  );
}
