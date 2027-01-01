"use client";

import { useEffect, useState, type ReactNode } from "react";

import type { CollectionDesign } from "./collection-config";
import CollectionKeywords from "./CollectionKeywords";
import CollectionTiles from "./CollectionTiles";
import SideCarousel from "./SideCarousel";
import styles from "./collection.module.css";

/* Khali box sirf local development me dikhte hain. */
const showPlaceholders = process.env.NODE_ENV !== "production";

const PRODUCTS_ID = "collection-products";

export function CollectionHero({ design }: { design: CollectionDesign }) {
  const [active, setActive] = useState(0);
  const slides = design.slides.filter((slide) => slide.image);
  const count = slides.length;

  useEffect(() => {
    if (count < 2) return;
    const timer = setTimeout(() => setActive((active + 1) % count), 5000);
    return () => clearTimeout(timer);
  }, [active, count]);

  return (
    <section className={styles.hero}>
      {slides.map((slide, i) => (
        <div key={i} className={styles.slide} data-active={i === active ? "true" : undefined} inert={i !== active}>
          <picture>
            {slide.mobileImage ? <source media="(max-width: 767px)" srcSet={slide.mobileImage} /> : null}
            <img src={slide.image} alt={slide.title} />
          </picture>
          <div className={styles.heroText}>
            <span>{slide.eyebrow}</span>
            <h2>
              {slide.title}
              <em>{slide.accent}</em>
            </h2>
            <p>{slide.points}</p>
            <a href={`#${PRODUCTS_ID}`}>{slide.button}</a>
          </div>
        </div>
      ))}
      {count > 1 ? (
        <div className={styles.heroDots}>
          {slides.map((_, i) => (
            <button key={i} type="button" aria-label={`Slide ${i + 1}`} data-active={i === active ? "true" : undefined} onClick={() => setActive(i)} />
          ))}
        </div>
      ) : null}
    </section>
  );
}

function Video({ src, poster }: { src: string; poster: string }) {
  return <video src={src} poster={poster || undefined} autoPlay muted loop playsInline preload="metadata" />;
}

export function CollectionVideo({ video }: { video: CollectionDesign["video"] }) {
  return (
    <section className={styles.banner}>
      {video.src ? <Video {...video} /> : <span className={styles.placeholder}>Video banner</span>}
    </section>
  );
}

/* Page ke upar: left me photo carousel (sirf badi screen), right me poori video. */
export function CollectionSplitHero({ design }: { design: CollectionDesign }) {
  return (
    <section className={styles.split}>
      <SideCarousel />
      <div className={styles.splitVideo}>
        <Video {...design.video} />
      </div>
    </section>
  );
}

/* Product grid ke niche wale saare sections. */
export function CollectionShowcase({ design, banner }: { design: CollectionDesign; banner?: ReactNode }) {
  return (
    <>
      {design.strip.length ? (
        <div className={styles.strip}>
          <div>
            {[0, 1, 2, 3].map((copy) =>
              design.strip.map((text) => (
                <span key={`${copy}-${text}`} aria-hidden={copy > 0}>{text}</span>
              )),
            )}
          </div>
        </div>
      ) : null}

      <CollectionTiles tiles={design.tiles} />

      {/* Video upar chala gaya ho to yahan admin banner. */}
      {banner ? (
        <div className={styles.bannerSlot}>{banner}</div>
      ) : !design.video.src && showPlaceholders ? (
        <CollectionVideo video={design.video} />
      ) : null}

      <CollectionKeywords />
    </>
  );
}

/* Product grid ki jagah: hero button aur photos yahan scroll karte hain. */
export function CollectionProductsAnchor() {
  return <div id={PRODUCTS_ID} className={styles.productsAnchor} />;
}
