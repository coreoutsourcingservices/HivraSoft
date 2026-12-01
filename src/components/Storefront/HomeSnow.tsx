"use client";

import { useEffect, useRef } from "react";
import styles from "./HomeSnow.module.css";

function addSnowflakes(snowfall: HTMLDivElement, flakeCount: number) {
  const flakes = document.createDocumentFragment();
  const snowflakes: HTMLSpanElement[] = [];
  for (let index = 0; index < flakeCount; index++) {
    const flake = document.createElement("span");
    const duration = 7 + Math.random() * 11;
    flake.className = styles.flake;
    if (index % 10 === 0) {
      flake.textContent = "❄︎";
      flake.style.fontSize = `${10 + Math.random() * 9}px`;
    } else {
      flake.classList.add(styles.snowball);
      flake.style.setProperty("--snowball-size", `${2 + Math.random() * 3}px`);
    }
    flake.style.left = `${((index + Math.random()) / flakeCount) * 100}%`;
    flake.style.animationDuration = `${duration}s`;
    flake.style.animationDelay = `-${Math.random() * duration}s`;
    flake.style.setProperty("--drift", `${Math.random() * 80 - 40}px`);
    flakes.append(flake);
    snowflakes.push(flake);
  }
  snowfall.append(flakes);
  return snowflakes;
}

export function PopupSnow() {
  const snowfallRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const snowfall = snowfallRef.current;
    if (!snowfall) return;
    addSnowflakes(snowfall, window.innerWidth < 768 ? 110 : 165);
    return () => snowfall.replaceChildren();
  }, []);

  return <div ref={snowfallRef} className={styles.popupSnow} aria-hidden="true" />;
}

export default function HomeSnow() {
  const cutoffRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cutoff = cutoffRef.current;
    const overlay = overlayRef.current;
    if (!cutoff || !overlay) return;

    const snowfall = overlay.querySelector<HTMLDivElement>("[data-snowfall]");
    const bursts = overlay.querySelector<HTMLDivElement>("[data-snow-bursts]");
    if (!snowfall || !bursts) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const snowflakes = addSnowflakes(snowfall, window.innerWidth < 768 ? 110 : 165);
    let exitAnimations: Animation[] = [];
    let falling = false;

    function cancelExit() {
      for (const animation of exitAnimations) animation.cancel();
      exitAnimations = [];
    }

    function updateBounds() {
      if (!cutoff || !overlay || !bursts || !snowfall) return;
      const bottom = Math.max(0, Math.min(window.innerHeight, cutoff.getBoundingClientRect().top));
      bursts.style.height = `${bottom}px`;
      overlay.hidden = motion.matches;
      if (overlay.hidden || bottom === 0) bursts.replaceChildren();

      const shouldFall = !motion.matches && bottom > window.innerHeight * 0.7;
      if (motion.matches) {
        cancelExit();
        snowfall.hidden = true;
      } else if (shouldFall && !falling) {
        cancelExit();
        snowfall.hidden = false;
      } else if (!shouldFall && falling) {
        // Move the existing flakes down from their paused positions.
        exitAnimations = snowflakes.map((flake) =>
          flake.animate(
            [{ translate: "0 0" }, { translate: `0 ${window.innerHeight + 40}px` }],
            { duration: 850 + Math.random() * 400, easing: "ease-in", fill: "forwards" },
          ),
        );
      }
      snowfall.classList.toggle(styles.paused, !shouldFall);
      falling = shouldFall;
    }

    function burst(event: MouseEvent) {
      if (!overlay || !bursts || motion.matches || event.detail === 0) return;
      if (!(event.target instanceof Node) || !cutoff?.parentElement?.contains(event.target)) return;
      updateBounds();
      if (overlay.hidden || event.clientY >= bursts.clientHeight) return;

      const group = document.createElement("div");
      group.className = styles.burst;
      group.style.left = `${event.clientX}px`;
      group.style.top = `${event.clientY}px`;
      const burstCount = 28;
      for (let index = 0; index < burstCount; index++) {
        const flake = document.createElement("span");
        const spark = index % 5 === 0;
        const angle = (index / burstCount) * Math.PI * 2;
        const distance = (spark ? 65 : 25) + Math.random() * 80;
        flake.className = styles.burstFlake;
        if (spark) flake.classList.add(styles.spark);
        flake.textContent = spark ? "✦" : index % 2 === 0 ? "❄︎" : "•";
        flake.style.fontSize = `${8 + Math.random() * 11}px`;
        flake.style.setProperty("--burst-x", `${Math.cos(angle) * distance}px`);
        flake.style.setProperty("--burst-y", `${Math.sin(angle) * distance}px`);
        group.append(flake);
      }
      group.addEventListener("animationend", () => group.remove(), { once: true });
      bursts.append(group);
    }

    const observer = new ResizeObserver(updateBounds);
    if (cutoff.parentElement) observer.observe(cutoff.parentElement);
    updateBounds();
    window.addEventListener("scroll", updateBounds, { passive: true });
    window.addEventListener("resize", updateBounds);
    document.addEventListener("click", burst);
    motion.addEventListener("change", updateBounds);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateBounds);
      window.removeEventListener("resize", updateBounds);
      document.removeEventListener("click", burst);
      motion.removeEventListener("change", updateBounds);
      cancelExit();
      snowfall.hidden = true;
      snowfall.replaceChildren();
      bursts.replaceChildren();
    };
  }, []);

  return (
    <div ref={cutoffRef} aria-hidden="true">
      <div ref={overlayRef} className={styles.overlay} data-home-snow hidden>
        <div data-snowfall hidden />
        <div className={styles.bursts} data-snow-bursts />
      </div>
    </div>
  );
}
