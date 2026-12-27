"use client";

import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRef, useState } from "react";
import { isSafeHref, type DocNode } from "@/lib/article";
import { mediaSrc } from "@/lib/blog";
import { DANGER, FIELD, LABEL, QUIET } from "./ui";
import { PHOTO_TYPES, uploadPhoto } from "./upload";

/* The article's text. Only what cleanDoc (lib/article.ts) keeps can be made here. */
const Photo = Image.extend({ parseHTML: () => [{ tag: 'img[src^="/media/"]' }] }); // pasted pictures from other sites are dropped
const EXTENSIONS = [
  StarterKit.configure({ heading: { levels: [2, 3] }, code: false, codeBlock: false, strike: false, underline: false, link: { openOnClick: false, defaultProtocol: "https", HTMLAttributes: { target: null, rel: null } } }),
  Photo, Placeholder.configure({ placeholder: "დაიწყეთ წერა…" }),
];

/** "weforward.ge/faq" → "https://weforward.ge/faq", "a@b.ge" → "mailto:a@b.ge"; null if it cannot be a link. */
function toHref(raw: string): string | null {
  const v = raw.trim();
  const full = isSafeHref(v) ? v : /^[^\s@/]+@[^\s@/]+\.\w+$/.test(v) ? `mailto:${v}` : /^[^\s/:]+\.[^\s/:]{2,}(\/\S*)?$/.test(v) ? `https://${v}` : null;
  return full && !/\s/.test(full) ? full : null;
}

export default function TextEditor({ label, initial, onChange }: { label: string; initial: DocNode; onChange: (doc: DocNode) => void }) {
  const change = useRef(onChange);
  change.current = onChange;
  const editor = useEditor({
    extensions: EXTENSIONS, content: initial, immediatelyRender: false, shouldRerenderOnTransaction: true,
    editorProps: { attributes: { class: "wf-article min-h-[360px] px-5 py-6 outline-none md:px-8", role: "textbox", "aria-multiline": "true", "aria-label": label } },
    onUpdate: ({ editor }) => change.current(editor.getJSON() as DocNode),
  });
  return (
    <div className="bg-white ring-1 ring-inset ring-[#d9d5f5] focus-within:ring-2 focus-within:ring-brand-500">
      {editor ? <Toolbar editor={editor} /> : <div className="h-[53px] border-b border-[#e9e7f4]" />}
      <EditorContent editor={editor} className="wf-editor" />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const file = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState<{ text: string; href: string } | null>(null); // the link being made; null: closed
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const run = () => editor.chain().focus();
  const tool = (label: string, sign: React.ReactNode, on: boolean | undefined, act: () => void) => (
    <button key={label} type="button" title={label} aria-label={label} aria-pressed={on} onMouseDown={(e) => e.preventDefault()} onClick={act}
      className={`inline-flex h-11 min-w-11 items-center justify-center px-2.5 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 ${on ? "bg-brand-500 text-white" : "hover:bg-[#f1efff]"}`}>{sign}</button>
  );
  const selected = () => { const { from, to } = editor.state.selection; return editor.state.doc.textBetween(from, to, " "); };
  function openLink() {
    setNote("");
    if (link) { setLink(null); return; }
    if (editor.isActive("link")) editor.commands.extendMarkRange("link"); // the cursor is in a link: edit all of it
    setLink({ text: selected(), href: String(editor.getAttributes("link").href ?? "") });
  }
  function applyLink() {
    if (!link) return;
    const href = toHref(link.href), text = link.text.trim();
    if (!href) { setNote(link.href.trim() ? "ბმული არასწორია." : "ჩაწერეთ მისამართი."); return; }
    // unchanged text keeps its bold/italic; new or edited text is written in its place. Typing after it is plain again.
    if (text && text === selected().trim()) run().setLink({ href }).setTextSelection(editor.state.selection.to).unsetMark("link").run();
    else run().insertContent({ type: "text", text: text || href.replace(/^(https?:\/\/|mailto:|tel:)/, ""), marks: [{ type: "link", attrs: { href } }] }).unsetMark("link").run();
    setLink(null); setNote("");
  }
  const linkKeys = (e: React.KeyboardEvent) => { if (e.key === "Enter") { e.preventDefault(); applyLink(); } if (e.key === "Escape") { setLink(null); run().run(); } };
  async function addPhoto(f?: File) {
    if (!f) return;
    setBusy(true); setNote("");
    try { const p = await uploadPhoto(f); run().insertContent({ type: "image", attrs: { src: mediaSrc(p.id), alt: "", width: p.width, height: p.height } }).run(); }
    catch (e) { setNote((e as Error).message); }
    setBusy(false);
  }
  const onImage = editor.isActive("image");
  return (
    <div className="sticky top-0 z-10 border-b border-[#e9e7f4] bg-white">
      <div role="toolbar" aria-label="ტექსტის ფორმატი" className="flex flex-wrap p-1">
        {tool("ქვესათაური", "H2", editor.isActive("heading", { level: 2 }), () => run().toggleHeading({ level: 2 }).run())}
        {tool("პატარა ქვესათაური", "H3", editor.isActive("heading", { level: 3 }), () => run().toggleHeading({ level: 3 }).run())}
        {tool("მუქი", <b>B</b>, editor.isActive("bold"), () => run().toggleBold().run())}
        {tool("დახრილი", <i className="font-serif">I</i>, editor.isActive("italic"), () => run().toggleItalic().run())}
        {tool("სია", "•—", editor.isActive("bulletList"), () => run().toggleBulletList().run())}
        {tool("დანომრილი სია", "1.", editor.isActive("orderedList"), () => run().toggleOrderedList().run())}
        {tool("ციტატა", "„“", editor.isActive("blockquote"), () => run().toggleBlockquote().run())}
        {tool("გამყოფი ხაზი", "—", undefined, () => run().setHorizontalRule().run())}
        {tool("ბმული", "ბმული", editor.isActive("link") || link !== null, openLink)}
        {tool("ფოტო", busy ? "იტვირთება…" : "ფოტო", undefined, () => { if (!busy) file.current?.click(); })}
        <span className="ml-auto flex">
          {tool("უკან დაბრუნება", "↶", undefined, () => run().undo().run())}
          {tool("ხელახლა", "↷", undefined, () => run().redo().run())}
        </span>
        <input ref={file} type="file" accept={PHOTO_TYPES} className="sr-only" tabIndex={-1} aria-label="ფოტო ტექსტში" onChange={(e) => { void addPhoto(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {link !== null && (
        <div role="group" aria-label="ბმული" className="flex flex-wrap items-end gap-3 border-t border-[#e9e7f4] p-3">
          <label className="min-w-[200px] flex-1"><span className={LABEL}>ბმულის ტექსტი</span><input autoFocus={!link.text} value={link.text} onChange={(e) => setLink({ ...link, text: e.target.value })} onKeyDown={linkKeys} placeholder="მაგ. იხილეთ მსგავსი სტატიები" className={FIELD} /></label>
          <label className="min-w-[200px] flex-1"><span className={LABEL}>ბმულის მისამართი</span><input autoFocus={!!link.text} value={link.href} onChange={(e) => setLink({ ...link, href: e.target.value })} onKeyDown={linkKeys} placeholder="/contact ან https://…" className={FIELD} /></label>
          <div className="flex"><button type="button" onClick={applyLink} className={QUIET}>შენახვა</button>
            {editor.isActive("link") && <button type="button" onClick={() => { run().extendMarkRange("link").unsetLink().run(); setLink(null); setNote(""); }} className={DANGER}>ბმულის მოხსნა</button>}</div>
        </div>
      )}
      {onImage && (
        <label className="flex flex-wrap items-center gap-3 border-t border-[#e9e7f4] p-2 text-[14px]">ფოტოს აღწერა
          <input value={String(editor.getAttributes("image").alt ?? "")} maxLength={200} onChange={(e) => editor.commands.updateAttributes("image", { alt: e.target.value })} placeholder="რა ჩანს ფოტოზე" className={`${FIELD} max-w-md flex-1`} />
        </label>
      )}
      <p role="alert" className="border-t border-[#e9e7f4] px-4 py-2 text-[14px] text-[#be123c] empty:hidden">{note}</p>
    </div>
  );
}
