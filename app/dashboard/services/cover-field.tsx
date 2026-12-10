import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export default function CoverField({ existing, name }: { existing?: string; name?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState("");
  const [removed, setRemoved] = useState(false);
  const [filename, setFilename] = useState("");
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);
  const source = preview || (!removed ? existing : undefined);
  return (
    <div className="catalog-cover">
      {source && <div className="catalog-cover-thumb">
        <Image src={source} alt={name || "Cover preview"} fill sizes="160px" unoptimized referrerPolicy="no-referrer" />
      </div>}
      <div>
        <label className="catalog-upload-label">Cover image
          <input ref={input} type="file" name="image" accept="image/jpeg,image/png,image/webp"
            onChange={event => {
              const file = event.target.files?.[0];
              setFilename(file?.name ?? "");
              setPreview(file && ["image/jpeg", "image/png", "image/webp"].includes(file.type)
                ? URL.createObjectURL(file) : "");
              if (file) setRemoved(false);
            }} />
        </label>
        <p>{filename || "JPEG, PNG or WebP · Up to 4 MB"}</p>
        {existing && !removed && <label className="catalog-check">
          <input type="checkbox" name="remove_image" checked={removed} onChange={() => {
            setRemoved(true); setFilename(""); setPreview(""); if (input.current) input.current.value = "";
          }} />Remove current image</label>}
        {removed && <>
          <input type="hidden" name="remove_image" value="true" />
          <button className="dash-link" type="button" onClick={() => setRemoved(false)}>Undo removal</button>
        </>}
      </div>
    </div>
  );
}
