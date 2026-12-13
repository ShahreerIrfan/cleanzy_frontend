"use client";

import { useRef, useState } from "react";

export default function RichTextEditor({
  name,
  defaultValue = "",
  placeholder = "Describe what customers can expect",
}: {
  name: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState(defaultValue);

  const exec = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      setHtml(editorRef.current.innerHTML);
    }
  };

  return (
    <div className="rounded-xl border border-slate-300 bg-white overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 border-b border-slate-200 bg-slate-50">
        <button type="button" onClick={() => exec("bold")} className="px-2 py-1 rounded text-xs font-bold hover:bg-slate-200 text-slate-700" title="Bold">B</button>
        <button type="button" onClick={() => exec("italic")} className="px-2 py-1 rounded text-xs italic hover:bg-slate-200 text-slate-700" title="Italic">I</button>
        <button type="button" onClick={() => exec("underline")} className="px-2 py-1 rounded text-xs underline hover:bg-slate-200 text-slate-700" title="Underline">U</button>
        <span className="w-px h-4 bg-slate-300 mx-1" aria-hidden="true" />
        <button type="button" onClick={() => exec("formatBlock", "H2")} className="px-2 py-1 rounded text-xs font-semibold hover:bg-slate-200 text-slate-700" title="Heading 2">H2</button>
        <button type="button" onClick={() => exec("formatBlock", "H3")} className="px-2 py-1 rounded text-xs font-semibold hover:bg-slate-200 text-slate-700" title="Heading 3">H3</button>
        <button type="button" onClick={() => exec("formatBlock", "P")} className="px-2 py-1 rounded text-xs hover:bg-slate-200 text-slate-700" title="Paragraph">P</button>
        <span className="w-px h-4 bg-slate-300 mx-1" aria-hidden="true" />
        <button type="button" onClick={() => exec("insertUnorderedList")} className="px-2 py-1 rounded text-xs hover:bg-slate-200 text-slate-700" title="Bullet List">• List</button>
        <button type="button" onClick={() => exec("insertOrderedList")} className="px-2 py-1 rounded text-xs hover:bg-slate-200 text-slate-700" title="Numbered List">1. List</button>
        <span className="w-px h-4 bg-slate-300 mx-1" aria-hidden="true" />
        <button type="button" onClick={() => exec("removeFormat")} className="px-2 py-1 rounded text-xs hover:bg-slate-200 text-slate-500" title="Clear formatting">Clear</button>
      </div>

      {/* Editable Area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        aria-label="Description"
        data-placeholder={placeholder}
        onInput={() => {
          if (editorRef.current) setHtml(editorRef.current.innerHTML);
        }}
        dangerouslySetInnerHTML={{ __html: defaultValue }}
        className="min-h-[150px] p-3.5 text-sm text-slate-800 focus:outline-none [&_h2]:text-lg [&_h2]:font-bold [&_h2]:mt-3 [&_h2]:mb-1.5 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-2 [&_h3]:mb-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2"
      />
      <input type="hidden" name={name} value={html} />
    </div>
  );
}
