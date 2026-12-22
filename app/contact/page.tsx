"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { Check, LoaderCircle, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import Header from "@/src/components/Header/Header";
import { SUPPORT_PHONE, SUPPORT_PHONE_HREF } from "@/lib/storefront-contact";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
const officeAddress = "E2, Sector 63, Noida, Uttar Pradesh 201301";

export default function ContactPage() {
  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      fullName: String(form.get("name") || "").trim(),
      email: String(form.get("email") || "").trim(),
      phone: `+91${phone}`,
      subject: String(form.get("subject") || "").trim(),
      message: String(form.get("message") || "").trim(),
    };
    try {
      const response = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result?.message || "We could not send your message. Please try again.");
      setSent(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We could not send your message. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return <>
    <Header />
    <main className="overflow-hidden bg-[#fdf8f6] text-[#2d2020]">
      <section className="relative flex min-h-[310px] items-center overflow-hidden bg-[#f4d5d0] px-[5%] py-12 sm:min-h-[340px]">
        <div className="absolute inset-0 bg-[url('/images/contact-support-banner.png')] bg-cover bg-top" role="img" aria-label="HivraSoft customer support representative ready to help" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#f9ded9]/95 via-[#f9ded9]/75 to-[#f9ded9]/5 sm:via-[#f9ded9]/60" />
        <div className="relative z-10 w-full max-w-[1500px]">
          <p className="text-xs font-medium uppercase tracking-[.35em] text-[#6b4d4a]">HivraSoft · We’re here for you</p>
          <h1 className="mt-3 font-serif text-6xl font-light leading-none sm:text-7xl">Contact <em className="text-[#c9847a]">Us</em></h1>
          <p className="mt-4 text-xs tracking-[.18em] text-[#6b4d4a] sm:text-sm">We’re ready to listen and help.</p>
          <div className="mt-7 flex gap-3">
            <a href="mailto:support@hivrasoft.com" aria-label="Email HivraSoft" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#b4645a]/30 bg-white/40 text-[#6b4d4a] backdrop-blur transition hover:-translate-y-1 hover:bg-[#c9847a] hover:text-white"><Mail size={18}/></a>
            <a href={SUPPORT_PHONE_HREF} aria-label="Call HivraSoft" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#b4645a]/30 bg-white/40 text-[#6b4d4a] backdrop-blur transition hover:-translate-y-1 hover:bg-[#c9847a] hover:text-white"><Phone size={18}/></a>
            <a href="#contact-form" aria-label="Send a message" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#b4645a]/30 bg-white/40 text-[#6b4d4a] backdrop-blur transition hover:-translate-y-1 hover:bg-[#c9847a] hover:text-white"><MessageCircle size={18}/></a>
          </div>
        </div>
      </section>

      <section id="contact-form" className="mx-auto grid w-full max-w-[1600px] gap-12 px-[5%] py-14 sm:py-16 lg:grid-cols-[.9fr_1.1fr] lg:gap-20 lg:py-20">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.35em] text-[#c9847a]">Get in touch</p>
          <h2 className="mt-3 font-serif text-5xl font-light leading-tight sm:text-6xl">We’d love to <em className="text-[#c9847a]">hear</em> from you</h2>
          <p className="mt-5 max-w-[560px] text-[15px] leading-8 text-[#6b4d4a]">Reach out with a product question or need help with an order. Our team is ready to provide sincere, prompt support. Include your Order ID if your message is about an order.</p>

          <div className="mt-8 grid gap-4">
            <a href="https://maps.google.com/?q=E2+Sector+63+Noida+201301" target="_blank" rel="noreferrer" className="group flex items-center gap-4 rounded-2xl border border-[#c88c82]/15 bg-white p-5 shadow-[0_4px_24px_rgba(180,100,90,.06)] transition hover:translate-x-1.5 hover:border-[#c88c82]/40 hover:shadow-[0_12px_40px_rgba(180,100,90,.12)]"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f5e6e4] text-[#c9847a] transition group-hover:bg-[#c9847a] group-hover:text-white"><MapPin size={22}/></span><span><span className="block text-xs font-semibold uppercase tracking-wider">Visit our office</span><span className="mt-1 block text-sm text-[#6b4d4a]">{officeAddress}</span></span></a>
            <a href="mailto:support@hivrasoft.com" className="group flex items-center gap-4 rounded-2xl border border-[#c88c82]/15 bg-white p-5 shadow-[0_4px_24px_rgba(180,100,90,.06)] transition hover:translate-x-1.5 hover:border-[#c88c82]/40 hover:shadow-[0_12px_40px_rgba(180,100,90,.12)]"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f5e6e4] text-[#c9847a] transition group-hover:bg-[#c9847a] group-hover:text-white"><Mail size={22}/></span><span><span className="block text-xs font-semibold uppercase tracking-wider">Mail us</span><span className="mt-1 block text-sm text-[#6b4d4a]">support@hivrasoft.com</span></span></a>
            <a href="mailto:hivrasoft@gmail.com" className="group flex items-center gap-4 rounded-2xl border border-[#c88c82]/15 bg-white p-5 shadow-[0_4px_24px_rgba(180,100,90,.06)] transition hover:translate-x-1.5 hover:border-[#c88c82]/40 hover:shadow-[0_12px_40px_rgba(180,100,90,.12)]"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f5e6e4] text-[#c9847a] transition group-hover:bg-[#c9847a] group-hover:text-white"><Mail size={22}/></span><span><span className="block text-xs font-semibold uppercase tracking-wider">Email us</span><span className="mt-1 block text-sm text-[#6b4d4a]">hivrasoft@gmail.com</span></span></a>
            <a href={SUPPORT_PHONE_HREF} className="group flex items-center gap-4 rounded-2xl border border-[#c88c82]/15 bg-white p-5 shadow-[0_4px_24px_rgba(180,100,90,.06)] transition hover:translate-x-1.5 hover:border-[#c88c82]/40 hover:shadow-[0_12px_40px_rgba(180,100,90,.12)]"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f5e6e4] text-[#c9847a] transition group-hover:bg-[#c9847a] group-hover:text-white"><Phone size={22}/></span><span><span className="block text-xs font-semibold uppercase tracking-wider">Call us</span><span className="mt-1 block text-sm text-[#6b4d4a]">{SUPPORT_PHONE}</span></span></a>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-3"><span className="mr-2 text-[10px] font-medium uppercase tracking-[.25em] text-[#6b4d4a]/70">Follow</span><a aria-label="Facebook" href="https://www.facebook.com/hivrasoft/" target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c88c82]/20 bg-white shadow-sm transition hover:-translate-y-1 hover:bg-[#f4eeeb]"><Image src="/images/social/facebook.png" alt="" width={20} height={20} className="h-5 w-5 object-contain"/></a><a aria-label="Instagram" href="https://www.instagram.com/hivrasoft/" target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c88c82]/20 bg-white shadow-sm transition hover:-translate-y-1 hover:bg-[#f4eeeb]"><Image src="/images/social/instagram.png" alt="" width={20} height={20} className="h-5 w-5 object-contain"/></a><a aria-label="YouTube" href="https://www.youtube.com/@HivraSoft" target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c88c82]/20 bg-white shadow-sm transition hover:-translate-y-1 hover:bg-[#f4eeeb]"><Image src="/images/social/youtube.png" alt="" width={20} height={20} className="h-5 w-5 object-contain"/></a><a aria-label="WhatsApp" href="http://wa.link/jsbngu" target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c88c82]/20 bg-white shadow-sm transition hover:-translate-y-1 hover:bg-[#f4eeeb]"><Image src="/images/social/whatsapp.png" alt="" width={20} height={20} className="h-5 w-5 object-contain"/></a></div>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-[#c88c82]/15 bg-white p-6 shadow-[0_12px_60px_rgba(180,100,90,.08)] sm:p-10">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#c9847a] via-[#c4a882] to-[#e8b4ae]"/>
          {sent ? <div className="flex min-h-[500px] flex-col items-center justify-center px-3 text-center"><span className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[#f5e6e4] text-[#c9847a]"><Check size={36}/></span><h2 className="mt-6 font-serif text-4xl">Thank <em className="text-[#c9847a]">you!</em></h2><p className="mt-4 max-w-md text-sm leading-7 text-[#6b4d4a]">Your message has been received. Our team will reply to your email within 24 hours. We appreciate you reaching out to HivraSoft. 💕</p><button onClick={() => { setSent(false); setPhone(""); }} className="mt-7 rounded-xl border border-[#c9847a] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[#c9847a] transition hover:bg-[#c9847a] hover:text-white">Send another message</button></div> : <>
            <h2 className="font-serif text-3xl">Send a <em className="text-[#c9847a]">message</em></h2>
            <p className="mt-2 text-sm text-[#6b4d4a]/75">Your message goes directly to our support team. We usually reply within 24 hours.</p>
            <form onSubmit={handleSubmit} className="mt-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block"><span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider">Name <b className="text-[#c9847a]">*</b></span><input name="name" required minLength={2} maxLength={120} autoComplete="name" placeholder="Your full name" className="w-full rounded-xl border border-[#c88c82]/20 bg-[#f9f0ee] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#6b4d4a]/40 focus:border-[#c9847a] focus:bg-white focus:ring-4 focus:ring-[#c9847a]/10"/></label>
                <label className="block"><span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider">Email <b className="text-[#c9847a]">*</b></span><input name="email" required type="email" maxLength={254} autoComplete="email" placeholder="your@email.com" className="w-full rounded-xl border border-[#c88c82]/20 bg-[#f9f0ee] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#6b4d4a]/40 focus:border-[#c9847a] focus:bg-white focus:ring-4 focus:ring-[#c9847a]/10"/></label>
              </div>
              <label className="mt-5 block"><span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider">Phone number <b className="text-[#c9847a]">*</b></span><span className="flex"><span className="flex items-center rounded-l-xl border border-r-0 border-[#c88c82]/20 bg-[#f5e6e4] px-4 text-sm text-[#6b4d4a]">🇮🇳 +91</span><input name="phone" required type="tel" inputMode="numeric" autoComplete="tel-national" value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))} pattern="[6-9][0-9]{9}" title="Enter a valid 10-digit Indian mobile number" maxLength={10} placeholder="9XXXXXXXXX" className="min-w-0 flex-1 rounded-r-xl border border-[#c88c82]/20 bg-[#f9f0ee] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#6b4d4a]/40 focus:border-[#c9847a] focus:bg-white focus:ring-4 focus:ring-[#c9847a]/10"/></span></label>
              <label className="mt-5 block"><span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider">Subject <span className="font-normal normal-case tracking-normal text-[#6b4d4a]/60">(optional)</span></span><input name="subject" maxLength={200} placeholder="How can we help?" className="w-full rounded-xl border border-[#c88c82]/20 bg-[#f9f0ee] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#6b4d4a]/40 focus:border-[#c9847a] focus:bg-white focus:ring-4 focus:ring-[#c9847a]/10"/></label>
              <label className="mt-5 block"><span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider">Comment or message <span className="font-normal normal-case tracking-normal text-[#6b4d4a]/60">(optional)</span></span><textarea name="message" maxLength={5000} rows={5} placeholder="Tell us how we can help..." className="w-full resize-y rounded-xl border border-[#c88c82]/20 bg-[#f9f0ee] px-4 py-3.5 text-sm leading-6 outline-none transition placeholder:text-[#6b4d4a]/40 focus:border-[#c9847a] focus:bg-white focus:ring-4 focus:ring-[#c9847a]/10"/></label>
              {error && <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}
              <button type="submit" disabled={sending} className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#c9847a] to-[#b87068] px-6 py-4 text-xs font-semibold uppercase tracking-[.2em] text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(180,100,90,.3)] disabled:cursor-wait disabled:opacity-70">{sending ? <><LoaderCircle size={16} className="animate-spin"/> Sending…</> : <>Send message <Send size={16}/></>}</button>
            </form>
          </>}
        </div>
      </section>

      <section className="pb-12 sm:pb-16"><div className="mx-auto flex max-w-[1600px] items-center gap-4 px-[5%]"><h2 className="whitespace-nowrap font-serif text-2xl font-light">Find <em className="text-[#c9847a]">us</em></h2><div className="h-px flex-1 bg-gradient-to-r from-[#c88c82]/40 to-transparent"/></div><div className="mt-5 h-[320px] overflow-hidden sm:h-[450px]"><iframe src="https://maps.google.com/maps?q=Hivra%20Soft%2C%20E-2%2C%20Hazratpur%20Wajidpur%2C%20Sector%2063%2C%20Noida%2C%20Uttar%20Pradesh%20201301&t=&z=17&ie=UTF8&iwloc=&output=embed" title="Hivra Soft lingerie store in Sector 63, Noida" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full w-full border-0" allowFullScreen/></div></section>
    </main>
  </>;
}
