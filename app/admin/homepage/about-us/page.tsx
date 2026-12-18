"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Check, ChevronRight, ImagePlus, LoaderCircle, Save, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ImageUploadField, type HomepageImage } from "@/src/components/Admin/HomepageAdminShared";
import { getAboutImageDeliveryUrl } from "@/src/lib/about-image-delivery";

type SlotKey = "hero" | "story" | "philosophy" | "comfort1" | "comfort2" | "comfort3" | "quality1" | "quality2" | "quality3" | "women" | "men" | "vision" | "design" | "inclusive" | "essentials" | "trust" | "family";
type AboutImage = HomepageImage & { x: number; y: number; zoom: number };
type ImageMap = Partial<Record<SlotKey, AboutImage | null>>;
type FrameSpec = { ratio: string; label: string; width: number; height?: number; minHeight?: number; radius?: string; crop: "cover" | "contain" };

const slots: { key: SlotKey; title: string; description: string }[] = [
  { key: "hero", title: "Hero banner", description: "Main image beside the About page headline." },
  { key: "story", title: "Our story", description: "Image in the Hivra Soft brand story section." },
  { key: "philosophy", title: "Our philosophy", description: "Image below the large philosophy heading." },
  { key: "comfort1", title: "Comfort story · Softness", description: "First image in the sticky comfort story." },
  { key: "comfort2", title: "Comfort story · Fit", description: "Second image in the sticky comfort story." },
  { key: "comfort3", title: "Comfort story · Ease", description: "Third image in the sticky comfort story." },
  { key: "quality1", title: "Quality · Fabric", description: "First image in the quality grid." },
  { key: "quality2", title: "Quality · Finishing", description: "Second image in the quality grid." },
  { key: "quality3", title: "Quality · Care", description: "Third image in the quality grid." },
  { key: "women", title: "Women’s collection", description: "Image linked to the women’s collection." },
  { key: "men", title: "Men’s collection", description: "Image linked to the men’s collection." },
  { key: "vision", title: "Our vision", description: "Full-width dark vision section background." },
  { key: "design", title: "Thoughtful design", description: "Design section feature image." },
  { key: "inclusive", title: "Inclusive comfort", description: "Image in the inclusive comfort section." },
  { key: "essentials", title: "Everyday essentials", description: "Image beside the essentials copy." },
  { key: "trust", title: "Trust", description: "Image in the trust section." },
  { key: "family", title: "Hivra Soft family", description: "Wide image in the closing family section." },
];

// Ratios follow the image containers in app/about-us/about.module.css.
const frameSpecs: Record<SlotKey, FrameSpec> = {
  hero: { ratio: "5 / 6", label: "Storefront hero: 560px column, 5:6 portrait frame.", width: 560, radius: "rounded-t-[50%] rounded-b-none", crop: "cover" },
  story: { ratio: "auto", label: "Storefront story: 580px column, 440px minimum height.", width: 580, minHeight: 440, crop: "cover" },
  philosophy: { ratio: "auto", label: "Storefront philosophy: 530px column, 270px height.", width: 530, height: 270, crop: "cover" },
  comfort1: { ratio: "1 / 1", label: "Storefront comfort: 540px square image.", width: 540, crop: "cover" },
  comfort2: { ratio: "1 / 1", label: "Storefront comfort: 540px square image.", width: 540, crop: "cover" },
  comfort3: { ratio: "1 / 1", label: "Storefront comfort: 540px square image.", width: 540, crop: "cover" },
  quality1: { ratio: "3 / 4", label: "Storefront fabric: 493px wide, 3:4 desktop crop.", width: 493, crop: "cover" },
  quality2: { ratio: "1 / 1", label: "Storefront finishing: 395px square desktop crop.", width: 395, crop: "cover" },
  quality3: { ratio: "3 / 5", label: "Storefront care: 296px wide, 3:5 desktop crop.", width: 296, crop: "cover" },
  women: { ratio: "4 / 5.2", label: "Storefront women card: 611px wide, portrait crop.", width: 611, crop: "cover" },
  men: { ratio: "4 / 5.2", label: "Storefront men card: 611px wide, portrait crop.", width: 611, crop: "cover" },
  vision: { ratio: "auto", label: "Storefront vision: full 1240px section width, at least 400px high.", width: 1240, minHeight: 400, crop: "cover" },
  design: { ratio: "auto", label: "Storefront design: 600px column, at least 400px high.", width: 600, minHeight: 400, crop: "cover" },
  inclusive: { ratio: "auto", label: "Storefront inclusive: full 1240px section width, 300px high.", width: 1240, height: 300, crop: "cover" },
  essentials: { ratio: "auto", label: "Storefront essentials: 540px column, at least 380px high.", width: 540, minHeight: 380, crop: "cover" },
  trust: { ratio: "auto", label: "Storefront trust: 540px column, at least 350px high.", width: 540, minHeight: 350, crop: "cover" },
  family: { ratio: "auto", label: "Storefront family: full 1240px section width, 270px high.", width: 1240, height: 270, crop: "cover" },
};
function AboutCropFrame({ url, title, ratio, x = 50, y = 50, zoom = 100, width = 460, height, minHeight, crop = "cover", radius = "rounded-xl", interactive = false, onChange = () => undefined }: { url?: string; title: string; ratio: string; x?: number; y?: number; zoom?: number; width?: number; height?: number; minHeight?: number; crop?: "cover" | "contain"; radius?: string; interactive?: boolean; onChange?: (patch: Partial<AboutImage>) => void }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ mode: "move" | "zoom"; pointerId: number; startX: number; startY: number; cropX: number; cropY: number; zoom: number; width: number; height: number } | null>(null);
  const [failed, setFailed] = useState(false);
  function beginCrop(event: React.PointerEvent<HTMLElement>, mode: "move" | "zoom") {
    if (!interactive || !frameRef.current) return;
    event.preventDefault(); event.stopPropagation();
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
  const imageUrl = getAboutImageDeliveryUrl(url || "") || url;
  return <div ref={frameRef} onPointerDown={(event) => beginCrop(event, "move")} onPointerMove={moveCrop} onPointerUp={endCrop} onPointerCancel={endCrop} className={`group relative mx-auto w-full touch-none select-none overflow-hidden border border-[#211A18]/10 bg-[#f9f0ee] ${interactive && url ? "cursor-grab active:cursor-grabbing" : ""} ${radius}`} style={{ ...(height ? { height: `${height}px` } : minHeight ? { minHeight: `${minHeight}px` } : { aspectRatio: ratio }), maxWidth: width }}>
    {imageUrl && !failed && <Image src={imageUrl} alt={`${title} ${interactive ? "crop editor" : "storefront preview"}`} fill unoptimized sizes={`(max-width: 768px) 100vw, ${width}px`} draggable={false} className="pointer-events-none" style={{ objectFit: crop, objectPosition: `${x}% ${y}%`, transform: `scale(${zoom / 100})` }} onError={() => setFailed(true)} />}
    {!url && <div className="pointer-events-none absolute inset-0 grid place-content-center text-xs text-[#8a5260]">Upload a photo to preview</div>}
    {failed && <div className="pointer-events-none absolute inset-0 grid place-content-center bg-[#f9e9e7] text-xs text-rose-700">Photo preview could not load</div>}
    {url && !failed && <div className="pointer-events-none absolute inset-0 border border-white/75 shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)]" />}
    {interactive && url && !failed && <button type="button" aria-label={`Drag corner to zoom ${title} photo`} title="Drag to zoom" onPointerDown={(event) => beginCrop(event, "zoom")} className="absolute right-1.5 top-1.5 grid h-7 w-7 cursor-nwse-resize place-items-center rounded-full border-2 border-white bg-[#a51d45] text-sm font-bold text-white shadow-md">↘</button>}
  </div>;
}

export default function AboutUsImageAdminPage() {
  const [images, setImages] = useState<ImageMap>({});
  const [savedImages, setSavedImages] = useState<ImageMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedKey, setSelectedKey] = useState<SlotKey>("comfort1");
  const entries = useMemo(() => slots.map((slot) => ({ slot, image: images[slot.key] || null, frame: frameSpecs[slot.key] })), [images]);
  const selected = entries.find((entry) => entry.slot.key === selectedKey) || entries[0];
  const hasChanges = Boolean(selected && JSON.stringify(images[selected.slot.key] || null) !== JSON.stringify(savedImages[selected.slot.key] || null));

  useEffect(() => {
    let active = true;
    apiFetch<{ images: ImageMap }>("/api/admin/about-page")
      .then((data) => {
        if (!active) return;
        const databaseImages = Object.fromEntries(Object.entries(data.images || {}).map(([key, image]) => [
          key,
          image?.url?.startsWith("https://res.cloudinary.com/") ? image : null,
        ])) as ImageMap;
        setImages(databaseImages);
        setSavedImages(databaseImages);
      })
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

  async function saveSelectedPhoto() {
    if (!selected || !hasChanges) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const slot = selected.slot.key;
      const image = images[slot] || null;
      const result = await apiFetch<{ images: ImageMap; message: string }>("/api/admin/about-page", { method: "PUT", body: { slot, image } });
      const savedImage = result.images?.[slot] || null;
      setImages((current) => ({ ...current, [slot]: savedImage }));
      setSavedImages((current) => ({ ...current, [slot]: savedImage }));
      setNotice(result.message || `${selected.slot.title} photo saved.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save About page images.");
    } finally { setSaving(false); }
  }

  return <main className="mx-auto w-full max-w-[1700px] pb-12 text-[#211A18]">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A51D45]">About Us page</p><h1 className="mt-2 text-3xl font-semibold">Manage About photos</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[#211A18]/60">Choose a storefront section, upload its photo, and adjust the crop. The preview uses the same frame ratio and crop as the About page. Changes are saved with image settings in the database.</p></div>
      <button type="button" onClick={() => void saveSelectedPhoto()} disabled={loading || saving || !hasChanges} className="inline-flex items-center gap-2 rounded-xl bg-[#A51D45] px-5 py-3 text-sm font-semibold text-white hover:bg-[#871738] disabled:opacity-50">{saving ? <LoaderCircle size={16} className="animate-spin" /> : hasChanges ? <Save size={16} /> : <Check size={16} />}{saving ? "Saving photo…" : hasChanges ? images[selectedKey]?.url ? "Save photo" : "Save removal" : "Saved"}</button>
    </div>
    {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700"><Check size={16} />{notice}</p>}
    {loading ? <p className="py-16 text-center text-sm text-[#211A18]/50">Loading About page photos…</p> : <div className="mt-7 grid gap-5 xl:grid-cols-[245px_minmax(0,1fr)]">
      <nav aria-label="About page photo slots" className="h-fit rounded-2xl border border-[#211A18]/10 bg-white p-4 shadow-sm xl:sticky xl:top-5">
        <h2 className="px-2 pb-1 text-sm font-semibold">About Us Page</h2><p className="px-2 pb-3 text-xs text-[#211A18]/55">Manage all page photos</p>
        <div className="grid gap-1">{entries.map(({ slot, image }) => <button key={slot.key} type="button" onClick={() => setSelectedKey(slot.key)} aria-current={selectedKey === slot.key ? "page" : undefined} className={`flex min-h-10 items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition ${selectedKey === slot.key ? "bg-[#A51D45] text-white" : "text-[#211A18]/75 hover:bg-[#fff2f2]"}`}>
          {image?.url ? <span className={`h-7 w-7 shrink-0 overflow-hidden rounded-md border ${selectedKey === slot.key ? "border-white/40" : "border-black/10"}`}><Image src={getAboutImageDeliveryUrl(image.url) || image.url} alt="" width={28} height={28} unoptimized className="h-full w-full object-cover" /></span> : <ImagePlus size={16} className="shrink-0" />}
          <span className="min-w-0 flex-1 truncate">{slot.title}</span><ChevronRight size={15} className="shrink-0" />
        </button>)}</div>
      </nav>
      {selected && <section key={selected.slot.key} className="min-w-0 rounded-2xl border border-[#211A18]/10 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A51D45]">Selected About section</p><h2 className="mt-1 text-xl font-semibold">{selected.slot.title}</h2><p className="mt-1 text-sm text-[#211A18]/55">{selected.slot.description}</p></div>
        <div className="grid gap-5">
          <div className="rounded-xl border border-[#211A18]/10 p-4"><h3 className="text-sm font-semibold">Upload / Replace Image</h3><div className="mt-3"><ImageUploadField label="Photo" folder="hivrasoft/about-us" value={selected.image?.url ? { url: selected.image.url, publicId: selected.image.publicId } : null} previewUrl={getAboutImageDeliveryUrl(selected.image?.url)} onChange={(uploaded) => update(selected.slot.key, { ...uploaded, x: selected.image?.x ?? 50, y: selected.image?.y ?? 50, zoom: selected.image?.zoom ?? 100 })} /></div>
            {selected.image?.url && <button type="button" onClick={() => update(selected.slot.key, null)} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-900"><Trash2 size={14} />Remove photo</button>}
          </div>
          <div className="w-full rounded-xl border border-[#211A18]/10 p-4"><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold">Crop &amp; Edit Image</h3><span className="text-[11px] text-[#211A18]/55">Zoom {selected.image?.zoom ?? 100}%</span></div>
            <AboutCropFrame key={selected.image?.url || selected.slot.key} url={selected.image?.url} title={selected.slot.title} ratio={selected.frame.ratio} width={selected.frame.width} height={selected.frame.height} minHeight={selected.frame.minHeight} crop={selected.frame.crop} radius={selected.frame.radius} x={selected.image?.x} y={selected.image?.y} zoom={selected.image?.zoom} interactive onChange={(patch) => update(selected.slot.key, patch)} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#211A18]/55"><span>Drag photo to reposition · drag corner to zoom</span><button type="button" onClick={() => update(selected.slot.key, { x: 50, y: 50, zoom: 100 })} className="font-semibold text-[#A51D45] hover:text-[#871738]">Reset crop</button></div>
          </div>
          <div className="w-full rounded-xl border border-[#211A18]/10 p-4"><h3 className="text-sm font-semibold">Storefront Preview <span className="font-normal text-[#211A18]/55">({selected.frame.label})</span></h3>
            <div className="mt-3 overflow-x-auto rounded-lg bg-[#f8f3f1] p-3"><AboutCropFrame key={`preview-${selected.image?.url || selected.slot.key}`} url={selected.image?.url} title={selected.slot.title} ratio={selected.frame.ratio} width={selected.frame.width} height={selected.frame.height} minHeight={selected.frame.minHeight} crop={selected.frame.crop} radius={selected.frame.radius} x={selected.image?.x} y={selected.image?.y} zoom={selected.image?.zoom} /></div>
          </div>
        </div>
      </section>}
    </div>}
  </main>;
}
