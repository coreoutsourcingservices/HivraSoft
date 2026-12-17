import SupportShell from "@/src/components/SupportShell";
import sanitizeHtml from "sanitize-html";

type FAQ = { _id?: string; question: string; answer: string; answerFormat?: "text" | "html" };

const fallbackFaqs: FAQ[] = [
  { question: "Can I return or exchange lingerie after delivery?", answer: "No. Due to hygiene and intimate-apparel safety standards, delivered items are not eligible for return or exchange. Damaged, defective or wrong-item claims are handled separately." },
  { question: "What should I do if I receive a damaged or wrong item?", answer: "Email support@hivrasoft.com within 48 hours of delivery with your Order ID, clear photos or video of the issue, and photos of the outer packaging and shipping label." },
  { question: "How long does delivery take within India?", answer: "Domestic orders usually arrive within 3–7 business days after dispatch, depending on your location." },
  { question: "When will my order be dispatched?", answer: "Orders are typically dispatched within 24–48 hours, excluding Sundays and public holidays." },
  { question: "Do you offer free shipping?", answer: "Yes. Free shipping is available on eligible orders above ₹1,499." },
  { question: "How do I track my order?", answer: "After dispatch, a tracking ID is sent by email or SMS. You can use that ID on our website or the courier partner’s tracking portal." },
  { question: "Can I cancel an order?", answer: "Cancellation is possible within 6 hours of order placement or before dispatch, whichever is earlier. Orders cannot be cancelled after they are handed to the courier." },
  { question: "Do you store card or bank details?", answer: "No. Payment data is handled through secure, PCI-compliant third-party payment gateways." },
  { question: "How can I contact Hivrasoft support?", answer: "Email support@hivrasoft.com and include your Order ID whenever your question relates to an existing order." },
];

async function getFaqs(): Promise<FAQ[]> {
  const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  try {
    const response = await fetch(apiUrl.replace(/\/$/, "") + "/api/faqs", { cache: "no-store" });
    if (!response.ok) return fallbackFaqs;
    const result = await response.json();
    return Array.isArray(result.faqs) ? result.faqs : fallbackFaqs;
  } catch {
    return fallbackFaqs;
  }
}

export default async function FAQPage() {
  const faqs = await getFaqs();

  return (
    <SupportShell
      eyebrow="Quick Answers"
      title="Frequently Asked Questions"
      description="The most common questions about ordering, delivery, returns, payments and support."
      wide
    >
      {faqs.length === 0 ? (
        <p className="rounded-2xl bg-rose-50/70 p-6 text-center text-base font-semibold text-slate-600">There are no published FAQs right now. Please contact our support team if you need help.</p>
      ) : (
        <div className="space-y-4">
          {faqs.map((item, index) => (
            <details
              key={item._id || item.question}
              className="group rounded-2xl border border-slate-200 bg-white open:border-rose-200 open:bg-rose-50/40"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 px-5 py-5 text-base font-black text-slate-900 sm:px-7 sm:py-6 sm:text-lg">
                <span><span className="mr-3 text-rose-500">{String(index + 1).padStart(2, "0")}</span>{item.question}</span>
                <span aria-hidden="true" className="text-2xl text-rose-500 transition group-open:rotate-45">+</span>
              </summary>
              {item.answerFormat === "html" ? <div className="faq-answer-content px-5 pb-6 pl-12 text-base leading-8 text-slate-600 [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:font-bold [&_li]:ml-5 [&_ol]:list-decimal [&_p]:mb-3 [&_ul]:list-disc sm:px-7 sm:pb-7 sm:pl-[4.25rem] sm:text-lg" dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.answer, { allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "h2", "h3", "h4", "ul", "ol", "li", "blockquote", "a"], allowedAttributes: { a: ["href", "target", "rel"] }, allowedSchemes: ["http", "https", "mailto"] }) }} /> : <p className="whitespace-pre-wrap px-5 pb-6 pl-12 text-base leading-8 text-slate-600 sm:px-7 sm:pb-7 sm:pl-[4.25rem] sm:text-lg">{item.answer}</p>}
            </details>
          ))}
        </div>
      )}
    </SupportShell>
  );
}
