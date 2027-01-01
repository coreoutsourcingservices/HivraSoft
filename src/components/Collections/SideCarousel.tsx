"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import styles from "./collection.module.css";

/* Video ke left wali photos. Isi order me chalti hain.
   Photo badalni ho to public/collections/side/ me, link yahan. */
const SLIDES = [
  { image: "t1", slug: "red-padded-wireless-pullover-bra-full-coverage" },
  { image: "t2", slug: "beige-padded-wireless-pullover-bra-full-coverage" },
  { image: "t3", slug: "black-printed-jelly-bra-with-removable-padded-cups" },
  { image: "t6", slug: "dusty-rose-strapless-push-up-bra" },
  { image: "t4", slug: "dusty-rose-padded-wireless-pullover-bra" },
  { image: "t5", slug: "beige-leopard-print-jelly-bra" },
  { image: "t7", slug: "black-padded-push-up-bra-with-floral-design" },
];

export default function SideCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = SLIDES.length;

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => setActive((active + 1) % count), 3000);
    return () => clearTimeout(timer);
  }, [active, paused, count]);

  return (
    <div className={styles.splitPhotos} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {SLIDES.map((slide, i) => {
        /* front: saamne, next: uske right me, prev: jo abhi gaya */
        const step = (i - active + count) % count;
        const position = step === 0 ? "front" : step === 1 ? "next" : step === count - 1 ? "prev" : "hidden";
        const name = slide.slug.replaceAll("-", " ");

        return (
          <Link
            key={slide.image}
            href={`/product/${slide.slug}`}
            prefetch={false}
            className={styles.splitCard}
            data-pos={position}
            aria-label={name}
            tabIndex={step === 0 ? undefined : -1}
            /* Peeche wala card click karne par pehle saamne aata hai. */
            onClick={(event) => {
              if (step === 0) return;
              event.preventDefault();
              setActive(i);
            }}
          >
            <img src={`/collections/side/${slide.image}.jpg?v=2`} alt={name} />
          </Link>
        );
      })}

      <button type="button" aria-label="Next photo" className={styles.splitNext} onClick={() => setActive((active + 1) % count)}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
