"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Check, LoaderCircle, Save, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ImageUploadField, type HomepageImage } from "@/src/components/Admin/HomepageAdminShared";

type SlotKey = "hero" | "story" | "philosophy" | "comfort1" | "comfort2" | "comfort3" | "quality1" | "quality2" | "quality3" | "women" | "men" | "vision" | "design" | "inclusive" | "essentials" | "trust" | "family";
type AboutImage = HomepageImage & { x: number; y: number; zoom: number };
type ImageMap = Partial<Record<SlotKey, AboutImage | null>>;

const slots: { key: SlotKey; title: string; description: string; frame?: string; ratio?: string }[] = [
  { key: "hero", title: "Hero banner", description: "Main image beside the About page headline.", frame: "About hero photo frame: approx. 540 Ã— 648 px on desktop (5:6 portrait); full content width on mobile at the same ratio.", ratio: "5 / 6" },
  { key: "story", title: "Our story", description: "Overlapping image in the brand story section." },
  { key: "philosophy", title: "Our philosophy", description: "Image below the large philosophy heading." },
  { key: "comfort1", title: "Comfort story Â· Softness", description: "First image in the sticky comfort story." },
  { key: "comfort2", title: "Comfort story Â· Fit", description: "Second image in the sticky comfort story." },
  { key: "comfort3", title: "Comfort story Â· Ease", description: "Third image in the sticky comfort story." },
  { key: "quality1", title: "Quality Â· Fabric", description: "First image in the quality grid." },
  { key: "quality2", title: "Quality Â· Finishing", description: "Second image in the quality grid." },
  { key: "quality3", title: "Quality Â· Care", description: "Third image in the quality grid." },
  { key: "women", title: "Womenâ€™s collection", description: "Image linked to the womenâ€™s collection." },
  { key: "men", title: "Menâ€™s collection", description: "Image linked to the menâ€™s collection." },
  { key: "vision", title: "Our vision", description: "Full-width dark vision section background." },
  { key: "design", title: "Thoughtful design", description: "Design section feature image." },
  { key: "inclusive", title: "Inclusive comfort", description: "Image in the inclusive comfort section." },
  { key: "essentials", title: "Everyday essentials", description: "Image beside the essentials copy." },
  { key: "trust", title: "Trust", description: "Image in the trust section." },
  { key: "family", title: "Hivra Soft family", description: "Wide image in the closing family section." },
];

const frameSpecs: Record<SlotKey, { ratio: string; label: string }> = {
  hero: { ratio: "5 / 6", label: "Desktop frame: approx. 540 Ã— 648 px Â· mobile keeps the same 5:6 ratio." },
  story: { ratio: "4 / 3", label: "Desktop frame: approx. 580 Ã— 440 px Â· landscape 4:3 crop." },
  philosophy: { ratio: "16 / 9", label: "Desktop frame: approx. 480 Ã— 270 px Â· landscape 16:9 crop." },
  comfort1: { ratio: "1 / 1", label: "Square photo frame: approx. 500 Ã— 500 px on desktop." },
  comfort2: { ratio: "1 / 1", label: "Square photo frame: approx. 500 Ã— 500 px on desktop." },
  comfort3: { ratio: "1 / 1", label: "Square photo frame: approx. 500 Ã— 500 px on desktop." },
  quality1: { ratio: "3 / 4", label: "Desktop frame: approx. 495 Ã— 660 px Â· portrait 3:4 crop." },
  quality2: { ratio: "1 / 1", label: "Desktop frame: approx. 395 Ã— 395 px Â· square crop." },
  quality3: { ratio: "3 / 5", label: "Desktop frame: approx. 295 Ã— 490 px Â· portrait 3:5 crop." },
  women: { ratio: "4 / 5.2", label: "Desktop card: approx. 590 Ã— 767 px Â· same size as Menâ€™s card." },
  men: { ratio: "4 / 5.2", label: "Desktop card: approx. 590 Ã— 767 px Â· same size as Womenâ€™s card." },
  vision: { ratio: "16 / 9", label: "Wide background crop Â· upload a landscape 16:9 image." },
  design: { ratio: "16 / 9", label: "Desktop frame: approx. 600 Ã— 340 px Â· landscape 16:9 crop." },
  inclusive: { ratio: "5 / 1", label: "Wide desktop frame: approx. 1240 Ã— 250 px Â· 5:1 crop." },
  essentials: { ratio: "15 / 8", label: "Desktop frame: approx. 600 Ã— 320 px Â· landscape 15:8 crop." },
  trust: { ratio: "4 / 3", label: "Desktop frame: approx. 600 Ã— 450 px Â· landscape 4:3 crop." },
  family: { ratio: "16 / 9", label: "Wide closing frame Â· landscape 16:9 crop." },
};

function AboutCropPreview({ url, title, ratio, x = 50, y = 50, zoom = 100, topArc = false, onChange }: { url?: string; title: string; ratio: string; x?: number; y?: number; zoom?: number; topArc?: boolean; onChange: (patch: Partial<AboutImage>) => void }) {
  const [loading, setLoading] = useState(Boolean(url)); const [failed, setFailed] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ mode: "move" | "zoom"; pointerId: number; startX: number; startY: number; cropX: number; cropY: number; zoom: number; width: number; height: number } | null>(null);
  function beginCrop(event: React.PointerEvent<HTMLDivElement>, mode: "move" | "zoom") {
    if (!frameRef.current) return; event.preventDefault(); event.stopPropagation();
    const rect = frameRef.current.getBoundingClientRect();
    gesture.current = { mode, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, cropX: x, cropY: y, zoom, width: rect.width, height: rect.height };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function moveCrop(event: React.PointerEvent<HTMLDivElement>) {
    const active = gesture.current; if (!active || active.pointerId !== event.pointerId) return;
    const dx = event.clientX - active.startX, dy = event.clientY - active.startY;
    if (active.mode === "zoom") { onChange({ zoom: Math.round(Math.min(160, Math.max(100, active.zoom + (dx + dy) * 0.18))) }); return; }
    onChange({ x: Math.round(Math.min(100, Math.max(0, active.cropX - dx / active.width * 100))), y: Math.round(Math.min(100, Math.max(0, active.cropY - dy / active.height * 100))) });
  }
  function endCrop(event: React.PointerEvent<HTMLDivElement>) { if (gesture.current?.pointerId === event.pointerId) gesture.current = null; }
  return <div ref={frameRef} onPointerDown={(event) => beginCrop(event, "move")} onPointerMove={moveCrop} onPointerUp={endCrop} onPointerCancel={endCrop} className={`group relative mx-auto mt-4 w-full max-w-[300px] touch-none select-none overflow-hidden border border-[#211A18]/10 bg-[#f9f0ee] ${url ? "cursor-grab active:cursor-grabbing" : ""} ${topArc ? "rounded-t-[50%] rounded-b-none" : "rounded-xl"}`} style={{ aspectRatio: ratio }}>
    {url && <Image src={url} alt={`${title} crop preview`} fill unoptimized sizes="(max-width: 768px) 100vw, 300px" draggable={false} className="pointer-events-none object-cover" style={{ objectPosition: `${x}% ${y}%`, transform: `scale(${zoom / 100})` }} onLoad={() => setLoading(false)} onError={() => { setLoading(false); setFailed(true); }} />}
    {loading && <div className="pointer-events-none absolute inset-0 grid place-content-center justify-items-center gap-2 bg-[#f9e9e7] text-xs text-[#8a5260]" role="status"><LoaderCircle size={20} className="animate-spin" />Loading photo preview</div>}
    {!url && <div className="pointer-events-none absolute inset-0 grid place-content-center text-xs text-[#8a5260]">Frame preview · upload a photo</div>}
    {failed && <div className="pointer-events-none absolute inset-0 grid place-content-center bg-[#f9e9e7] text-xs text-rose-700" role="status">Photo preview could not load</div>}
    {url && !loading && !failed && <><div className="pointer-events-none absolute inset-0 border border-white/75 shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)]" /><span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-black/65 px-2.5 py-1 text-[9px] font-semibold text-white">Storefront crop · {ratio.replaceAll(" / ", ":")} · {zoom}%</span><button type="button" aria-label={`Drag corner to zoom ${title} photo`} title="Drag to zoom" onPointerDown={(event) => beginCrop(event, "zoom")} className="absolute right-1.5 top-1.5 grid h-7 w-7 cursor-nwse-resize place-items-center rounded-full border-2 border-white bg-[#a51d45] text-sm font-bold text-white shadow-md">↘</button></>}
  </div>;
}
export default function AboutUsImageAdminPage() {
  const [images, setImages] = useState<ImageMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const entries = useMemo(() => slots
    .map((slot) => ({ slot, image: images[slot.key] || null, frame: frameSpecs[slot.key] }))
    .sort((a, b) => Number(b.slot.key.startsWith("comfort")) - Number(a.slot.key.startsWith("comfort"))), [images]);

  useEffect(() => {
    let active = true;
    apiFetch<{ images: ImageMap }>("/api/admin/about-page")
      .then((data) => { if (active) setImages(data.images || {}); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Unable to load About page images."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function update(key: SlotKey, patch: Partial<AboutImage> | null) {
    setImages((current) => {
      if (!patch) return { ...current, [key]: null };
      const previous = current[key];
      return { ...current, [key]: { url: "", publicId: "", x: 50, y: 50, zoom: 100, ...previous, ...patch } };
    });
    setNotice("");
  }

  async function save() {
    setSaving(true); setError(""); setNotice("");
    try {
      const result = await apiFetch<{ images: ImageMap; message: string }>("/api/admin/about-page", {
        method: "PUT",
        body: { images },
      });
      setImages(result.images || images);
      setNotice(result.message || "About page images saved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save About page images.");
    } finally {
      setSaving(false);
    }
  }

  return <main className="mx-auto w-full max-w-[1500px] pb-12 text-[#211A18]">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A51D45]">Homepage content</p><h1 className="mt-2 text-3xl font-semibold">About Us photos</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[#211A18]/60">The first three photos control the Comfort section (Softness, Fit, Ease). Upload each About page photo, drag it inside the frame to reposition, and drag the corner handle to zoom. Save to publish every crop.</p></div>
      <button type="button" onClick={() => void save()} disabled={loading || saving} className="inline-flex items-center gap-2 rounded-xl bg-[#A51D45] px-5 py-3 text-sm font-semibold text-white hover:bg-[#871738] disabled:opacity-50">{saving ? <LoaderCircle size={16} className="animate-spin" /> : <Save size={16} />}Save changes</button>
    </div>
    {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700"><Check size={16} />{notice}</p>}
    {loading ? <p className="py-16 text-center text-sm text-[#211A18]/50">Loading About page photosâ€¦</p> : <div className="mt-7 grid gap-5 xl:grid-cols-3">
      {entries.map(({ slot, image, frame }) => <section key={slot.key} className="rounded-2xl border border-[#211A18]/10 bg-white p-5 shadow-sm">
        <div className="mb-4"><h2 className="text-base font-semibold">{slot.title}</h2><p className="mt-1 text-xs text-[#211A18]/55">{slot.description}</p></div>
        <ImageUploadField label="Photo" folder="hivrasoft/about-us" value={image?.url ? { url: image.url, publicId: image.publicId } : null} onChange={(uploaded) => update(slot.key, { ...uploaded, x: image?.x ?? 50, y: image?.y ?? 50, zoom: image?.zoom ?? 100 })} />
        <p className="mt-3 rounded-lg bg-[#fff5f4] px-3 py-2 text-xs leading-5 text-[#7a354a]">{frame.label} Â· Ratio {frame.ratio.replaceAll(" / ", ":")}</p>
      <AboutCropPreview key={image?.url || slot.key} url={image?.url} title={slot.title} ratio={frame.ratio} x={image?.x} y={image?.y} zoom={image?.zoom} topArc={slot.key === "hero"} onChange={(patch) => update(slot.key, patch)} />
        {image?.url && <>
          <p className="mt-3 text-center text-[11px] text-[#211A18]/55">Drag photo to move · drag the top-right handle to zoom · storefront frame stays {frame.ratio.replaceAll(" / ", ":")}</p>
          <button type="button" onClick={() => update(slot.key, { x: 50, y: 50, zoom: 100 })} className="mt-3 text-xs font-semibold text-[#A51D45] hover:text-[#871738]">Reset crop</button>          <button type="button" onClick={() => update(slot.key, null)} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-900"><Trash2 size={14} />Remove photo</button>
        </>}
      </section>)}
    </div>}
  </main>;
}
