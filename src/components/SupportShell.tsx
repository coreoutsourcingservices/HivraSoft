
import Header from "@/src/components/Header/Header";
import type { ReactNode } from "react";

interface SupportShellProps {
  eyebrow?: string;
  title: string;
  description?: string;
  wide?: boolean;
  children: ReactNode;
}

export default function SupportShell({
  eyebrow = "Hivrasoft Support",
  title,
  description,
  wide = false,
  children,
}: SupportShellProps) {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#FBF8F5] text-[#251B19]">


      <section className={`relative mx-auto ${wide ? "max-w-[1440px]" : "max-w-6xl"} px-5 pb-16 pt-12 sm:px-8 sm:pt-16 lg:px-12`}>
        <div className="mb-10 max-w-3xl">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.28em] text-rose-500">
            {eyebrow}
          </p>

          <h1 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            {title}
          </h1>

          {description ? (
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
              {description}
            </p>
          ) : null}
        </div>

        <div className={`rounded-[32px] border border-rose-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur sm:p-8 ${wide ? "lg:p-12" : "lg:p-10"}`}>
          {children}
        </div>

        <div className="mt-8 flex flex-col gap-3 rounded-3xl border border-slate-200 bg-slate-950 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-rose-300">
              Still need help?
            </p>

            <p className="mt-1 text-sm text-slate-300">
              Our support team is available at support@hivrasoft.com.
            </p>
          </div>

          <a
            href="mailto:support@hivrasoft.com"
            className="inline-flex w-fit rounded-full bg-white px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-rose-100"
          >
            Email Support
          </a>
        </div>
      </section>
      </main>
    </>
  );
}
