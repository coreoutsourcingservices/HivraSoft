import SupportShell from "@/src/components/SupportShell";

export default function PrivacyPage() {
  return (
    <SupportShell
      eyebrow="Legal"
      title="Privacy Policy"
      description="Hivrasoft.com · Effective Date: 13 February 2026"
      wide
    >
      <div className="space-y-8">
        <nav aria-label="Privacy policy sections" className="flex flex-wrap gap-2 border-b border-slate-200 pb-6">
          {[
            ["information", "Information collected"],
            ["usage", "How we use it"],
            ["protection", "Data protection"],
            ["draw", "Lucky draw terms"],
          ].map(([href, label]) => (
            <a key={href} href={`#${href}`} className="rounded-full border border-rose-100 bg-rose-50/70 px-4 py-2 text-sm font-semibold text-[#8F173D] transition hover:bg-[#8F173D] hover:text-white">
              {label}
            </a>
          ))}
        </nav>

        <div className="rounded-3xl bg-[#251B19] p-7 text-sm leading-7 text-slate-200 sm:p-10 sm:text-base">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-rose-300">Your privacy matters</p>
          At Hivrasoft, available at <strong className="text-white">www.hivrasoft.com</strong>,
          we prioritise the privacy of our visitors. This Privacy Policy explains
          the types of information collected and recorded by Hivrasoft and how we use it.
        </div>

        <section id="information" className="scroll-mt-28">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-rose-500">
            Information We Collect
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-[#FBF8F5] p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
              <h2 className="font-black text-slate-950">Personal Information</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Name, email address, phone number, and shipping or billing address.
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-[#FBF8F5] p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
              <h2 className="font-black text-slate-950">Payment Details</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                We do not store your card or bank details. Payments are processed
                through secure, PCI-compliant third-party gateways.
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-[#FBF8F5] p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
              <h2 className="font-black text-slate-950">Log Files</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                We may collect technical data such as IP address, browser type
                and timestamps to improve user experience.
              </p>
            </div>
          </div>
        </section>

        <section id="usage" className="scroll-mt-28 rounded-3xl border border-rose-100 bg-rose-50/60 p-7 sm:p-10">
          <h2 className="text-xl font-black text-slate-950">How We Use Your Information</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-600 sm:text-base">
            <li>To process and deliver your orders.</li>
            <li>To communicate order updates, newsletters or promotional offers.</li>
            <li>To help prevent fraudulent transactions.</li>
          </ul>
        </section>

        <section id="protection" className="scroll-mt-28 rounded-3xl border border-slate-200 bg-white p-7 sm:p-10">
          <h2 className="text-xl font-black text-slate-950">Data Protection</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
            We use SSL encryption to help ensure your data is transmitted
            securely. We do not sell or rent your personal information to third parties.
          </p>
        </section>

        <section id="draw" className="scroll-mt-28 rounded-3xl border border-rose-100 bg-rose-50/60 p-7 sm:p-10">
          <h2 className="text-xl font-black text-slate-950">
            Diwali Lucky Draw Terms &amp; Conditions
          </h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-slate-600 sm:text-base">
            <li>10 lucky customers will each win a gold coin through our Diwali lucky draw.</li>
            <li>Shop for the qualifying amount to unlock your entry.</li>
            <li>Only prepaid orders are eligible for this offer.</li>
            <li>Winners will be selected through a lucky draw.</li>
            <li>A qualifying purchase does not guarantee a prize.</li>
            <li>Each winner will receive a 0.1 g gold coin.</li>
            <li>Winners will be announced within 2 days of purchasing.</li>
          </ol>
        </section>
      </div>
    </SupportShell>
  );
}
