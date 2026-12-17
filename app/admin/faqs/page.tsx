"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { HelpCircle, Plus, Pencil, Trash2, X, Save, RefreshCw } from "lucide-react";
import { confirmAdminAction } from "@/src/components/Admin/AdminConfirmProvider";
import WordBlogEditor from "@/src/components/Admin/WordBlogEditor";
import type { BlogImage } from "@/lib/blog";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
type FAQ = { _id: string; question: string; answer: string; answerFormat: "text" | "html"; sortOrder: number; isActive: boolean };
const blankForm = { question: "", answer: "", answerFormat: "text" as "text" | "html", sortOrder: 10, isActive: true };

export default function AdminFaqsPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadFaqs = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL + "/api/admin/faqs", { credentials: "include", cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message || "Could not load FAQs.");
      setFaqs(Array.isArray(result.faqs) ? result.faqs : []);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load FAQs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadFaqs(); }, [loadFaqs]);

  function resetForm() {
    setEditingId(null);
    setForm(blankForm);
  }

  function startEdit(faq: FAQ) {
    setEditingId(faq._id);
    setForm({ question: faq.question, answer: faq.answer, answerFormat: faq.answerFormat || "text", sortOrder: faq.sortOrder, isActive: faq.isActive });
    setNotice("");
  }

  async function saveFaq(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const url = API_URL + "/api/admin/faqs" + (editingId ? "/" + editingId : "");
      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message || "Could not save FAQ.");
      const wasEditing = Boolean(editingId);
      resetForm();
      setNotice(wasEditing ? "FAQ updated and reflected on the storefront." : "FAQ added and published to the storefront.");
      await loadFaqs();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save FAQ.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleFaq(faq: FAQ) {
    try {
      const response = await fetch(API_URL + "/api/admin/faqs/" + faq._id, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...faq, isActive: !faq.isActive }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message || "Could not update FAQ status.");
      await loadFaqs();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update FAQ status.");
    }
  }

  async function deleteFaq(faq: FAQ) {
    const confirmed = await confirmAdminAction({
      title: "Delete FAQ?",
      description: "This question and answer will be removed from the storefront.",
      itemName: faq.question,
      confirmLabel: "Delete FAQ",
      destructive: true,
    });
    if (!confirmed) return;
    try {
      const response = await fetch(API_URL + "/api/admin/faqs/" + faq._id, { method: "DELETE", credentials: "include" });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message || "Could not delete FAQ.");
      if (editingId === faq._id) resetForm();
      setNotice("FAQ deleted.");
      await loadFaqs();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete FAQ.");
    }
  }

  return (
    <div className="mx-auto max-w-[1500px] space-y-6 pb-12">
      <section className="rounded-[30px] bg-[#211A18] px-7 py-8 text-white sm:px-9">
        <p className="text-[10px] font-semibold uppercase tracking-[.24em] text-[#E7AE72]">Storefront content</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div><h1 className="text-3xl font-semibold sm:text-[34px]">Frequently Asked Questions</h1><p className="mt-2 text-sm text-white/60">Manage answers shown on the public FAQ page.</p></div>
          <button onClick={() => void loadFaqs()} className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-xs font-semibold hover:bg-white/10"><RefreshCw size={14}/> Refresh</button>
        </div>
      </section>

      {error && <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {notice && <div role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</div>}

      <section className="rounded-[26px] border border-[#211A18]/10 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex items-center gap-3"><span className="rounded-xl bg-[#F8E8ED] p-3 text-[#A51D45]"><HelpCircle size={19}/></span><div><h2 className="text-lg font-semibold">{editingId ? "Edit FAQ" : "Add FAQ"}</h2><p className="text-xs text-[#211A18]/50">Active questions appear on the storefront in display order.</p></div></div>
        <form onSubmit={saveFaq} className="grid gap-4">
          <label className="grid gap-2 text-xs font-semibold text-[#211A18]/70">Question
            <input required maxLength={300} value={form.question} onChange={(e) => setForm((v) => ({ ...v, question: e.target.value }))} placeholder="Write the customer question" className="h-12 rounded-xl border border-[#211A18]/15 px-4 text-sm font-normal outline-none focus:border-[#A51D45]"/>
          </label>
          <div className="grid gap-3 text-xs font-semibold text-[#211A18]/70">
            <div className="flex flex-wrap items-center justify-between gap-3"><span>Answer</span><div className="inline-flex rounded-xl bg-[#F7F3F1] p-1"><button type="button" onClick={() => setForm((v) => ({ ...v, answerFormat: "text", answer: v.answerFormat === "html" && typeof window !== "undefined" ? new DOMParser().parseFromString(v.answer, "text/html").body.textContent || "" : v.answer }))} className={`rounded-lg px-3 py-2 text-xs ${form.answerFormat === "text" ? "bg-white text-[#A51D45] shadow-sm" : "text-[#211A18]/60"}`}>Simple text</button><button type="button" onClick={() => setForm((v) => ({ ...v, answerFormat: "html" }))} className={`rounded-lg px-3 py-2 text-xs ${form.answerFormat === "html" ? "bg-white text-[#A51D45] shadow-sm" : "text-[#211A18]/60"}`}>Rich / HTML (Blog editor)</button></div></div>
            {form.answerFormat === "text" ? <textarea required maxLength={5000} rows={7} value={form.answer} onChange={(e) => setForm((v) => ({ ...v, answer: e.target.value }))} placeholder="Write a clear answer for customers" className="w-full resize-y rounded-xl border border-[#211A18]/15 px-4 py-3 text-sm font-normal leading-6 outline-none focus:border-[#A51D45]"/> : <WordBlogEditor value={form.answer} onChange={(answer) => setForm((v) => ({ ...v, answer }))} onImageUpload={async (_file): Promise<BlogImage> => { throw new Error("Images are not available in FAQ answers."); }} compact placeholder="Write an answer" />}
            <span className="text-[11px] font-normal text-[#211A18]/45">Plain text is shown as written. Rich content is sanitized before it appears on the storefront.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-semibold text-[#211A18]/70">Display order
              <input type="number" min={0} step={1} value={form.sortOrder} onChange={(e) => setForm((v) => ({ ...v, sortOrder: Number(e.target.value) }))} className="h-10 w-24 rounded-lg border border-[#211A18]/15 px-3 text-sm"/>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#211A18]/70"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm((v) => ({ ...v, isActive: e.target.checked }))} className="accent-[#A51D45]"/> Show on storefront</label>
            <div className="ml-auto flex gap-2">
              {editingId && <button type="button" onClick={resetForm} className="inline-flex items-center gap-2 rounded-xl border border-[#211A18]/15 px-4 py-3 text-xs font-semibold"><X size={14}/> Cancel</button>}
              <button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#A51D45] px-5 py-3 text-xs font-semibold text-white disabled:opacity-50">{editingId ? <Save size={14}/> : <Plus size={14}/>} {saving ? "Saving..." : editingId ? "Save changes" : "Add FAQ"}</button>
            </div>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-[26px] border border-[#211A18]/10 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#211A18]/10 px-5 py-4"><h2 className="font-semibold">Saved FAQs</h2><span className="rounded-full bg-[#FAF8F6] px-3 py-1 text-xs text-[#211A18]/60">{faqs.length} entries</span></div>
        {loading ? <p className="p-10 text-center text-sm text-[#211A18]/50">Loading FAQs...</p> : faqs.length === 0 ? <p className="p-10 text-center text-sm text-[#211A18]/50">No FAQs found.</p> : <div className="divide-y divide-[#211A18]/10">{faqs.map((faq, index) => <article key={faq._id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 gap-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8E8ED] text-xs font-semibold text-[#A51D45]">{String(index + 1).padStart(2, "0")}</span><div className="min-w-0"><h3 className="font-semibold text-[#211A18]">{faq.question}</h3><p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm leading-6 text-[#211A18]/60">{faq.answerFormat === "html" ? faq.answer.replace(/<[^>]*>/g, " ") : faq.answer}</p><p className="mt-3 text-[10px] text-[#211A18]/40">{faq.answerFormat === "html" ? "Rich / HTML" : "Simple text"} · Order {faq.sortOrder} · {faq.isActive ? "Visible on storefront" : "Hidden from storefront"}</p></div></div>
          <div className="flex shrink-0 items-center gap-2 sm:pl-4"><button onClick={() => void toggleFaq(faq)} className={faq.isActive ? "rounded-full bg-emerald-50 px-3 py-2 text-[10px] font-semibold text-emerald-700" : "rounded-full bg-slate-100 px-3 py-2 text-[10px] font-semibold text-slate-600"}>{faq.isActive ? "Active" : "Hidden"}</button><button onClick={() => startEdit(faq)} aria-label="Edit FAQ" className="rounded-lg border border-[#211A18]/10 p-2.5 text-[#211A18]/65 hover:text-[#A51D45]"><Pencil size={14}/></button><button onClick={() => void deleteFaq(faq)} aria-label="Delete FAQ" className="rounded-lg border border-red-100 p-2.5 text-red-600 hover:bg-red-50"><Trash2 size={14}/></button></div>
        </article>)}</div>}
      </section>
    </div>
  );
}
