"use client";

import { useState } from "react";
import { ChevronRight, Heart, House, Ruler, Shirt, Sparkles } from "lucide-react";
import Header from "@/src/components/Header/Header";

type ChartId = "men" | "bra" | "panties" | "sports-bra" | "lingerie-set";

const categories: Array<{ id: ChartId; title: string; subtitle: string; icon: "men" | "bra" | "panties" | "set" }> = [
  { id: "men", title: "Men's Underwear", subtitle: "Briefs, trunks, thongs & G-strings", icon: "men" },
  { id: "bra", title: "Women's Bras", subtitle: "Bra & sports bra", icon: "bra" },
  { id: "panties", title: "Women's Panties", subtitle: "Panties, hipsters & thongs", icon: "panties" },
  { id: "lingerie-set", title: "Lingerie Set", subtitle: "Bra & panties set", icon: "set" },
];

const menRows = [
  ["S", "28-30", "30-32", "71-76", "76-81"],
  ["M", "30-32", "34-36", "76-81", "86-91"],
  ["L", "32-34", "36-38", "81-86", "91-97"],
  ["XL", "34-36", "38-40", "86-91", "97-102"],
  ["XXL", "36-38", "40-42", "91-97", "102-107"],
];

const braRows = [
  ["32", "27-28", "32-33", "33-34", "34-35", "35-36"],
  ["34", "29-30", "34-35", "35-36", "36-37", "37-38"],
  ["36", "31-32", "36-37", "37-38", "38-39", "39-40"],
  ["38", "33-34", "38-39", "39-40", "40-41", "41-42"],
  ["40", "35-36", "40-41", "41-42", "42-43", "43-44"],
];

const pantiesRows = [
  ["S", "24-26", "34-35", "61-66", "86-91"],
  ["M", "26-28", "36-37", "66-71", "91-97"],
  ["L", "28-30", "38-40", "71-76", "97-102"],
  ["XL", "30-32", "40-41", "76-81", "102-107"],
  ["XXL", "32-34", "42-44", "81-86", "107-112"],
];

const sportsBraRows = [
  ["XS", "26-28", "30-32", "28A-30A", "60-65"],
  ["S", "28-30", "32-34", "30A-32B", "65-70"],
  ["M", "30-32", "34-36", "32B-34C", "70-75"],
  ["L", "32-34", "36-38", "34C-36D", "75-80"],
  ["XL", "34-36", "38-40", "36D-38DD", "80-85"],
];

const setBraRows = [
  ["30", "26", "30"], ["30", "26", "31"],
  ["32", "28", "32"], ["32", "28", "33"],
  ["34", "30", "34"], ["34", "30", "35"],
  ["36", "32", "36"], ["36", "32", "37"],
  ["38", "34", "38"], ["38", "34", "39"],
  ["40", "36", "40"], ["40", "36", "41"],
];

const setPantiesRows = [
  ["S", "28-30", "32-34"],
  ["M", "30-32", "35-37"],
  ["L", "32-34", "38-40"],
  ["XL", "34-36", "41-43"],
  ["2XL", "36-38", "44-45"],
];

function CategoryIcon({ kind }: { kind: (typeof categories)[number]["icon"] }) {
  if (kind === "men") return <Shirt aria-hidden="true" className="h-7 w-7 -rotate-90" strokeWidth={1.7} />;
  if (kind === "bra") return <Heart aria-hidden="true" className="h-7 w-7" strokeWidth={1.7} />;
  if (kind === "panties") return <Sparkles aria-hidden="true" className="h-7 w-7" strokeWidth={1.7} />;
  return <Shirt aria-hidden="true" className="h-7 w-7" strokeWidth={1.7} />;
}

function DataTable({
  headers,
  rows,
  compact = false,
}: {
  headers: string[];
  rows: string[][];
  compact?: boolean;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#D9D4D5] bg-white shadow-sm">
      <table className={`w-full border-collapse text-center ${compact ? "min-w-[390px] text-[12px] sm:text-sm" : "min-w-[620px] text-xs sm:text-sm"}`}>
        <thead>
          <tr className="bg-[#211A18] text-white">
            {headers.map((header) => (
              <th key={header} scope="col" className="border-r border-white/25 px-3 py-3 font-semibold last:border-r-0">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={`${row[0]}-${index}`} className="odd:bg-white even:bg-[#F7F5F4]">
              {row.map((cell, cellIndex) => cellIndex === 0 ? (
                <th key={`${cell}-${cellIndex}`} scope="row" className="border-r border-t border-[#D9D4D5] px-3 py-2.5 font-bold text-[#211A18]">{cell}</th>
              ) : (
                <td key={`${cell}-${cellIndex}`} className="border-r border-t border-[#D9D4D5] px-3 py-2.5 text-[#35302F] last:border-r-0">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MeasureNote({ children }: { children: React.ReactNode }) {
  return (
    <aside className="mt-5 flex gap-4 rounded-2xl border border-[#F4D7E1] bg-gradient-to-r from-[#FFF0F5] to-[#FFF9FA] p-4 sm:p-5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#C41250] shadow-sm"><Ruler className="h-5 w-5" /></span>
      <div>
        <h3 className="text-sm font-bold text-[#B31345]">How to measure</h3>
        <p className="mt-1 text-xs leading-5 text-[#4B4144] sm:text-sm">{children}</p>
      </div>
    </aside>
  );
}

export default function SizeGuidePage() {
  const [selected, setSelected] = useState<ChartId>("men");
  const [setType, setSetType] = useState<"bra" | "panties">("bra");
  const activeCategory = categories.find((category) => category.id === selected)!;

  return (
    <>
      <Header />
      <main className="min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_50%_0%,#fff_0%,#fff9fb_40%,#fff4f8_100%)] px-4 pb-16 pt-7 text-[#211A18] sm:px-7 sm:pt-10">
        <div className="mx-auto max-w-[1480px]">
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#70686A]">
            <House className="h-3.5 w-3.5" /><span>Home</span><ChevronRight className="h-3 w-3" /><span className="font-semibold text-[#B31345]">Size Guide</span>
          </div>

          <header className="mx-auto mb-8 mt-5 max-w-2xl text-center sm:mb-10">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#A81745]">Find your perfect fit</p>
            <h1 className="mt-1 text-4xl font-black tracking-tight sm:text-5xl">Size Guide</h1>
            <span className="mx-auto mt-2 block h-1 w-16 rounded-full bg-[#C41250]" />
            <p className="mt-3 text-sm leading-6 text-[#554D4E]">Choose a category to see its size chart. All measurements are in inches.</p>
          </header>

          <section className="grid overflow-hidden rounded-[28px] border border-[#F0E7EA] bg-white/95 shadow-[0_20px_65px_rgba(113,40,67,0.10)] lg:min-h-[490px] lg:grid-cols-[270px_minmax(0,1fr)]">
            <nav aria-label="Size chart categories" className="border-b border-[#F2E9EC] bg-white p-3 sm:p-5 lg:border-b-0 lg:border-r">
              <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A8D91]">Categories</p>
              <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
                {categories.map((category) => {
                  const active = category.id === selected;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelected(category.id)}
                      className={`group flex min-w-[218px] flex-1 items-center gap-3 rounded-2xl border px-3 py-3 text-left transition sm:min-w-[235px] lg:min-w-0 ${active ? "border-[#D92C63] bg-[#FFF6F8] shadow-[0_5px_18px_rgba(196,18,80,0.08)]" : "border-transparent bg-white hover:border-[#F1D7E0] hover:bg-[#FFF9FA]"}`}
                    >
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${active ? "bg-[#FFE3EC] text-[#C41250]" : "bg-[#FCF3F6] text-[#D44978]"}`}><CategoryIcon kind={category.icon} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold leading-5 text-[#171314]">{category.title}</span>
                        <span className="mt-0.5 block text-[10px] leading-4 text-[#756B6E]">{category.subtitle}</span>
                      </span>
                      <ChevronRight className={`h-4 w-4 shrink-0 ${active ? "text-[#C41250]" : "text-[#B9AEB2]"}`} />
                    </button>
                  );
                })}
              </div>
            </nav>

            <div className="min-w-0 p-5 sm:p-7 lg:p-8 xl:p-10">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-[#F0E7EA] pb-4">
                <div>
                  <h2 className="text-2xl font-black tracking-tight sm:text-[28px]">{selected === "sports-bra" ? "Women's Sports Bra Size Guide" : `${activeCategory.title} Size Guide`}</h2>
                  <span className="mt-2 block h-[3px] w-12 rounded-full bg-[#C41250]" />
                </div>
                {selected === "bra" && (
                  <div role="group" aria-label="Women's bra chart" className="flex rounded-full bg-[#F8EFF2] p-1">
                    <button type="button" onClick={() => setSelected("bra")} className="rounded-full bg-[#B31345] px-4 py-2 text-xs font-bold text-white">Bra</button>
                    <button type="button" onClick={() => setSelected("sports-bra")} className="rounded-full px-4 py-2 text-xs font-semibold text-[#6C5260] hover:bg-white">Sports Bra</button>
                  </div>
                )}
              </div>

              {selected === "men" && <>
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-[#51484A]">Briefs, trunks, thongs, G-string</p>
                <DataTable headers={["Size", "Waist (inches)", "Hip (inches)", "Waist (cm)", "Hip (cm)"]} rows={menRows} />
                <MeasureNote>Waist: wrap the measuring tape around your natural waist without pulling it tight. Hip: measure around the fullest part of your hips.</MeasureNote>
              </>}

              {selected === "bra" && <>
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-[#51484A]">Bra &amp; sports bra</p>
                <DataTable headers={["Bra Size", "Underbust (inches)", "A Cup (inches)", "B Cup (inches)", "C Cup (inches)", "D Cup (inches)"]} rows={braRows} />
                <MeasureNote>Underbust: measure around your ribcage, just below your bust. Overbust: measure around the fullest part of your bust while keeping the tape level.</MeasureNote>
              </>}

              {selected === "sports-bra" && <>
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-[#51484A]">Sports bra (high support)</p>
                <DataTable headers={["Size", "Underbust (inches)", "Bust (inches)", "UK Size", "EU Size"]} rows={sportsBraRows} />
                <MeasureNote>Underbust: measure around your ribcage, just below your bust. Bust: measure around the fullest part of your bust while wearing a non-padded bra.</MeasureNote>
              </>}

              {selected === "panties" && <>
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-[#51484A]">Panties, hipsters &amp; thongs</p>
                <DataTable headers={["Size", "Waist (inches)", "Hip (inches)", "Waist (cm)", "Hip (cm)"]} rows={pantiesRows} />
                <MeasureNote>Waist: wrap the measuring tape around your natural waist. Hip: measure around the fullest part of your hips.</MeasureNote>
              </>}

              {selected === "lingerie-set" && <>
                <p className="mb-4 text-xs font-bold uppercase tracking-wide text-[#51484A]">Bra and panties size chart</p>
                <div role="group" aria-label="Lingerie set chart type" className="mb-5 inline-flex rounded-xl border border-[#F0D9E1] bg-[#FFF8FA] p-1">
                  <button type="button" onClick={() => setSetType("bra")} className={`rounded-lg px-4 py-2 text-xs font-bold transition ${setType === "bra" ? "bg-[#B31345] text-white shadow" : "text-[#6C5260] hover:bg-white"}`}>Bra Size Chart</button>
                  <button type="button" onClick={() => setSetType("panties")} className={`rounded-lg px-4 py-2 text-xs font-bold transition ${setType === "panties" ? "bg-[#B31345] text-white shadow" : "text-[#6C5260] hover:bg-white"}`}>Panties Size Chart</button>
                </div>
                {setType === "bra" ? <>
                  <DataTable compact headers={["Size", "Under Bust", "Over Bust"]} rows={setBraRows} />
                  <p className="mt-2 text-[11px] text-[#74696C]">Measurements are in inches.</p>
                </> : <>
                  <DataTable compact headers={["Size", "Waist (inch)", "Hips (inch)"]} rows={setPantiesRows} />
                  <p className="mt-2 text-[11px] text-[#74696C]">Measurements are in inches.</p>
                </>}
                <MeasureNote>Measure around the ribcage just below the bust, over the fullest part of the bust, around the natural waist, and around the fullest part of the hips.</MeasureNote>
              </>}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
