import Link from "next/link";

import styles from "./collection.module.css";

/* Jelly Bra aur Push-up Bra pages par video ke neeche dikhte hain. */
const GROUPS = [
  {
    href: "/women/bra/jelly-bra",
    keywords: "jelly bra, wireless jelly bra, seamless jelly bra, jelly bra for women, padded jelly bra, wireless padded bra, seamless padded bra, seamless wireless bra, seamless t shirt bra, invisible seamless bra, seamless soft bra, comfortable seamless bra, seamless bra for women, invisible bra for women, seamless lightly padded bra, seamless everyday bra, seamless bra with support, wireless comfortable bra, seamless push up bra, wireless seamless padded bra",
  },
  {
    href: "/women/bra/push-up-bra",
    keywords: "push up bra, push up bra for women, padded push up bra, wireless push up bra, seamless push up bra, wireless padded push up bra, comfortable push up bra, push up bra wireless, lightly padded push up bra, full coverage push up bra, push up bra for small breasts, push up bra with lift, best push up bra, padded wireless bra, seamless lift bra, push up bralette, wireless lift bra, women's wireless push up bra, padded bra with lift, everyday push up bra",
  },
  {
    href: "/women/bra",
    keywords: "strapless bra, strapless bra for women, strapless padded bra, padded strapless bra, wireless strapless bra, strapless seamless bra, seamless strapless bra, strapless push up bra, strapless padded push up bra, strapless bra for backless dress, bra for strapless dress, strapless bra for women online, strapless bra with support, strapless bra full coverage, strapless lightly padded bra, strapless wireless padded bra, strapless bra without wire, strapless bra for backless top, seamless strapless push up bra, comfortable strapless bra",
  },
  {
    href: "/women/bra",
    keywords: "backless bra, backless bra for women, backless bra for backless dress, bra for backless dress, bra for backless blouse, backless bra online, backless padded bra, padded backless bra, invisible bra, invisible bra under clothes, low back bra, backless strapless bra, seamless backless bra, backless bra with support",
  },
];

/* Bina heading ke ek hi list; dobara aane wala keyword ek baar. */
const KEYWORDS = new Map(
  GROUPS.flatMap(({ href, keywords }) => keywords.split(", ").map((keyword) => [keyword, href] as const)),
);

export default function CollectionKeywords() {
  return (
    <section aria-label="Popular searches" className={styles.section}>
      <div className="rounded-2xl border border-[#F1D9DC] bg-[#FFFDFC] px-4 py-5 sm:px-6 sm:py-6">
        <ul className="flex flex-wrap gap-2">
          {[...KEYWORDS].map(([keyword, href]) => (
            <li key={keyword} className="max-w-full">
              <Link
                href={href}
                prefetch={false}
                className={`${styles.jelly} group relative inline-flex max-w-full overflow-hidden rounded-full border border-[#E9CDD3] bg-white px-3 py-2 text-[11px] font-medium capitalize italic leading-4 text-[#655A5C] transition-colors duration-500 hover:border-[#DA8DA3] hover:text-[#92243F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9547A] focus-visible:ring-offset-2 motion-reduce:transition-none sm:text-[12px]`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-[#F6C8D5] transition-transform duration-500 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
                />
                <span className="relative break-words">{keyword}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
