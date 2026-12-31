"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import type { CollectionDesign } from "./collection-config";
import styles from "./collection.module.css";

/* Desktop par har box kis taraf se khulega (clip-path ka shuruaati roop). */
const REVEAL_FROM = [
  "inset(0% 0% 100% 0%)", // 1: upar se neeche (curtain)
  "inset(0% 50% 0% 50%)", // 2: beech se dono taraf
  "inset(50% 0% 50% 0%)", // 3: beech se upar-neeche
  "inset(100% 0% 0% 0%)", // 4: neeche se upar
];

export default function CollectionTiles({ tiles }: { tiles: CollectionDesign["tiles"] }) {
  const root = useRef<HTMLElement>(null);
  const touchX = useRef<number | null>(null);
  const [active, setActive] = useState(0);

  const showEmpty = process.env.NODE_ENV !== "production";
  const items = tiles.items.filter((tile) => tile.image || showEmpty);
  const count = items.length;

  /* Desktop: scroll karke section aaye tab GSAP animation. */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia(root);

    media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top 70%", once: true },
      });
      gsap.utils.toArray<HTMLElement>("[data-tile]").forEach((tile, i) => {
        const at = i * 0.18;
        timeline
          .fromTo(tile, { clipPath: REVEAL_FROM[i % 4] }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.inOut", clearProps: "clipPath" }, at)
          .from(tile.querySelector("[data-media]"), { scale: 1.3, duration: 1.6, ease: "power2.out" }, at);
        const text = tile.querySelector("[data-text]");
        if (text) timeline.from(text, { y: 30, autoAlpha: 0, duration: 0.6 }, at + 0.7);
      });
    });

    return () => media.revert();
  }, []);

  /* Mobile slider apne aap aage badhta hai. */
  useEffect(() => {
    if (count < 2) return;
    const timer = setTimeout(() => setActive((active + 1) % count), 3500);
    return () => clearTimeout(timer);
  }, [active, count]);

  /* 0 = saamne, 1 = daayen, -1 = baayen, 2 = chhupa hua */
  const position = (i: number) => {
    const step = (i - active + count) % count;
    return step === 0 ? 0 : step === 1 ? 1 : step === count - 1 ? -1 : 2;
  };

  if (!count) return null;

  return (
    <section className={styles.section} ref={root}>
      <header className={`${styles.heading} ${styles.tilesHeading}`}>
        <div>
          <h2>{tiles.title}</h2>
          <p>{tiles.subtitle}</p>
        </div>
      </header>
      <div
        className={styles.tiles}
        onTouchStart={(event) => (touchX.current = event.touches[0].clientX)}
        onTouchEnd={(event) => {
          if (touchX.current === null) return;
          const moved = event.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(moved) > 40) setActive((active + (moved < 0 ? 1 : count - 1)) % count);
        }}
      >
        {items.map((tile, i) => (
          <a key={i} href="#collection-products" className={styles.tile} data-tile data-pos={position(i)}>
            <span className={styles.tileMedia} data-media>
              {tile.image ? <img src={tile.image} alt={tile.title || `${tiles.title} ${i + 1}`} style={{ objectPosition: tile.position }} loading="lazy" /> : <span className={styles.placeholder}>Photo {i + 1}</span>}
            </span>
            {tile.title ? (
              <span className={styles.tileText} data-text>
                <strong>{tile.title}</strong>
              </span>
            ) : null}
          </a>
        ))}
      </div>
    </section>
  );
}
