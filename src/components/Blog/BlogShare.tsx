"use client";
import Image from "next/image";
import { useState } from "react";

export default function BlogShare({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const currentUrl = url;
  const encUrl = encodeURIComponent(currentUrl); const encTitle = encodeURIComponent(title);
  const iconAssets: Record<string, string> = { Facebook: "/images/social/facebook.png", WhatsApp: "/images/social/whatsapp.png" };
  const links = [
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`],
    ["X", `https://twitter.com/intent/tweet?url=${encUrl}&text=${encTitle}`],
    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`],
    ["WhatsApp", `https://wa.me/?text=${encTitle}%20${encUrl}`],
  ];
  return <div className="flex flex-wrap gap-2">{links.map(([label,href])=><a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${label}`} title={`Share on ${label}`} className="flex h-9 min-w-9 items-center justify-center gap-2 rounded-full border border-[#211A18]/10 px-3 text-[10px] font-semibold text-[#211A18]/60 hover:border-[#A51D45] hover:text-[#A51D45]">{iconAssets[label] ? <Image src={iconAssets[label]} alt="" width={20} height={20} className="h-5 w-5 object-contain" /> : label}</a>)}<button onClick={async()=>{try{await navigator.clipboard.writeText(url);setCopied(true);setTimeout(()=>setCopied(false),1500);}catch{}}} className="rounded-full border border-[#211A18]/10 px-3 py-2 text-[10px] font-semibold text-[#211A18]/60 hover:border-[#A51D45] hover:text-[#A51D45]">{copied?"Copied":"Copy Link"}</button></div>;
}
