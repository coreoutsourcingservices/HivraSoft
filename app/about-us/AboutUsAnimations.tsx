"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./about.module.css";

gsap.registerPlugin(ScrollTrigger);

export default function AboutUsAnimations() {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const scope = root.current?.closest("main");
    if (!scope) return;
    const buttonListeners: Array<() => void> = [];
    const marqueeListeners: Array<() => void> = [];
    const parallaxMm = gsap.matchMedia();
    const refresh = () => ScrollTrigger.refresh();
    const ctx = gsap.context(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const headings = gsap.utils.toArray<HTMLElement>("[data-about-split]", scope);

    const hero = scope.querySelector<HTMLElement>("[data-about-hero-copy]");
    const heroImage = scope.querySelector<HTMLElement>("[data-about-hero-art]");
    const heroWords = hero?.querySelectorAll<HTMLElement>("[data-hero-word]");
    const navItems = document.querySelectorAll<HTMLElement>("header a, header button");
    if (navItems.length) gsap.from(navItems, { y: -18, autoAlpha: 0, duration: 0.75, stagger: 0.045, ease: "power3.out" });

    if (hero && heroWords?.length) {
      gsap.timeline({ defaults: { ease: "power4.out" } })
        .from(hero.querySelector("[data-about-eyebrow]"), { y: 20, autoAlpha: 0, duration: 0.65 })
        .from(heroWords, { yPercent: 115, duration: 1.1, stagger: 0.09 }, "-=0.4")
        .from(hero.querySelector("[class*='lede']"), { y: 24, autoAlpha: 0, duration: 0.75 }, "-=0.55")
        .from(hero.querySelectorAll("[class*='heroActions'] > *"), { y: 18, autoAlpha: 0, duration: 0.55, stagger: 0.13 }, "-=0.4");
    }
    if (hero) {
      gsap.fromTo(hero, { y: 0 }, {
        y: -64,
        ease: "none",
        scrollTrigger: {
          trigger: hero.closest("section"),
          start: "top top",
          end: "bottom top",
          scrub: 0.7,
        },
      });
    }
    if (heroImage) {
      gsap.fromTo(heroImage, { autoAlpha: 0.7, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", delay: 0.22 });
    }
    const badge = scope.querySelector("[class*='heroBadge']");
    if (badge) gsap.to(badge, { y: -12, duration: 2.8, ease: "sine.inOut", repeat: -1, yoyo: true });

    gsap.utils.toArray<HTMLElement>("[data-about-marquee-track]", scope).forEach((track) => {
      const halfWidth = () => track.scrollWidth / 2;
      gsap.to(track, { x: () => -halfWidth(), duration: () => Math.max(14, halfWidth() / 38), ease: "none", repeat: -1, modifiers: { x: (x) => `${parseFloat(x) % halfWidth()}px` } });
      const tween = gsap.getTweensOf(track)[0];
      const pause = () => tween?.pause();
      const resume = () => tween?.resume();
      const marquee = track.closest("[data-about-marquee]");
      marquee?.addEventListener("mouseenter", pause);
      marquee?.addEventListener("mouseleave", resume);
      if (marquee) marqueeListeners.push(() => {
        marquee.removeEventListener("mouseenter", pause);
        marquee.removeEventListener("mouseleave", resume);
      });
    });

    headings.filter((heading) => !heading.closest("[data-about-hero-copy]")).forEach((heading) => {
      const words = heading.querySelectorAll<HTMLElement>("[data-anim-word]");
      if (words.length) gsap.from(words, { yPercent: 115, duration: 1.1, stagger: 0.07, ease: "power4.out", scrollTrigger: { trigger: heading, start: "top 88%", once: true } });
    });

    gsap.utils.toArray<HTMLElement>("section h2:not([data-about-split]):not([data-about-philosophy]), section h3", scope).forEach((heading) => {
      gsap.from(heading, { y: 30, autoAlpha: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: heading, start: "top 90%", once: true } });
    });

    gsap.utils.toArray<HTMLElement>("[data-about-eyebrow], section p, section article, section li, [class*='collectionText'], [class*='familyStrip'] > span", scope).forEach((element) => {
      if (element.closest("[data-about-hero-copy]") || element.closest("[data-about-split]")) return;
      gsap.from(element, { y: 34, autoAlpha: 0, duration: 0.85, ease: "power3.out", scrollTrigger: { trigger: element, start: "top 91%", once: true } });
    });

    gsap.utils.toArray<HTMLElement>("[data-about-image-reveal]", scope).forEach((element) => {
      gsap.fromTo(element, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.35, ease: "power3.inOut", scrollTrigger: { trigger: element, start: "top 88%", once: true } });
      // Keep the uploaded photo at its saved scale so its full composition remains visible.
    });

    const comfortGrid = scope.querySelector<HTMLElement>("[data-about-comfort-grid]");
    const comfortArt = scope.querySelector<HTMLElement>("[data-about-comfort-art]");
    const steps = gsap.utils.toArray<HTMLElement>("[data-about-steps] article", scope);
    const desktop = window.matchMedia("(min-width: 801px)");
    if (comfortGrid && comfortArt && steps.length === 3) {
      const layers = gsap.utils.toArray<HTMLElement>(`.${styles["comfort-layer"]}`, comfortArt);
      gsap.set(layers.slice(1), { autoAlpha: 0, scale: 1.05 });
      let activeStep = -1;
      const activateStep = (index: number) => {
        if (index === activeStep) return;
        activeStep = index;
        steps.forEach((step, i) => step.classList.toggle(styles["step-active"], i === index));
        layers.forEach((layer, i) => layer.classList.toggle(styles["is-active"], i === index));
        layers.forEach((layer, i) => gsap.to(layer, { autoAlpha: i === index ? 1 : 0, scale: i === index ? 1 : 1.04, duration: 0.65, ease: "power2.out", overwrite: true }));
        // Do not zoom/pan the active photo; the admin crop preview is the storefront crop.
      };
      if (desktop.matches) {
        steps.forEach((step, index) => ScrollTrigger.create({
          trigger: step,
          start: "center center",
          onEnter: () => activateStep(index),
          onEnterBack: () => activateStep(index),
        }));
      } else {
        steps.forEach((step, index) => ScrollTrigger.create({ trigger: step, start: "top 62%", end: "bottom 62%", onEnter: () => activateStep(index), onEnterBack: () => activateStep(index) }));
      }
    }

    gsap.utils.toArray<HTMLElement>("[data-about-speed]", scope).forEach((element) => {
      const desktopSpeed = Number(element.dataset.aboutSpeed || 20);
      parallaxMm.add({
        desktop: "(min-width: 801px)",
        mobile: "(max-width: 800px)",
      }, (context) => {
        const speed = context.conditions?.mobile ? desktopSpeed * 0.35 : desktopSpeed;
        gsap.fromTo(element, { y: -speed }, { y: speed, ease: "none", scrollTrigger: { trigger: element.closest("section") || element, start: "top bottom", end: "bottom top", scrub: 0.65 } });
      });
    });

    const philosophy = scope.querySelector("[data-about-philosophy]");
    if (philosophy) gsap.utils.toArray<HTMLElement>("[data-philosophy-row]", philosophy).forEach((row, i) => gsap.fromTo(row, { x: i % 2 ? 32 : -32 }, { x: i % 2 ? -32 : 32, ease: "none", scrollTrigger: { trigger: philosophy, start: "top bottom", end: "bottom top", scrub: 0.8 } }));

    const visionImage = scope.querySelector<HTMLElement>("[data-about-vision-image]");
    if (visionImage) gsap.fromTo(visionImage, { yPercent: -12 }, { yPercent: 12, ease: "none", scrollTrigger: { trigger: visionImage.closest("section"), start: "top bottom", end: "bottom top", scrub: 0.7 } });
    const cue = scope.querySelector<HTMLElement>(".scroll-cue i");
    if (cue) gsap.fromTo(cue, { scaleY: 0, transformOrigin: "top" }, { scaleY: 1, transformOrigin: "top", duration: 1.1, repeat: -1, yoyo: true, ease: "power2.inOut" });

    const progress = scope.querySelector<HTMLElement>(".about-progress");
    if (progress) gsap.to(progress, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });

    gsap.utils.toArray<HTMLElement>("section[data-about-bg]", scope).forEach((section) => {
      ScrollTrigger.create({ trigger: section, start: "top 55%", end: "bottom 55%", onToggle: (self) => { if (self.isActive) gsap.to(scope, { backgroundColor: section.dataset.aboutBg, duration: 0.7, ease: "power2.out" }); } });
    });

    const buttons = gsap.utils.toArray<HTMLElement>(".about-button", scope);
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      buttons.forEach((button) => {
        const move = (event: MouseEvent) => {
          const rect = button.getBoundingClientRect();
          gsap.to(button, { x: (event.clientX - rect.left - rect.width / 2) * 0.2, y: (event.clientY - rect.top - rect.height / 2) * 0.25, duration: 0.4, ease: "power3.out" });
        };
        const leave = () => gsap.to(button, { x: 0, y: 0, duration: 0.45, ease: "power3.out" });
        const enter = () => gsap.to(button, { backgroundPosition: "0% 50%", duration: 0.4, ease: "power2.out" });
        button.addEventListener("mousemove", move);
        button.addEventListener("mouseleave", leave);
        button.addEventListener("mouseenter", enter);
        buttonListeners.push(() => { button.removeEventListener("mousemove", move); button.removeEventListener("mouseleave", leave); button.removeEventListener("mouseenter", enter); });
      });
    }

    const pulse = scope.querySelector<HTMLElement>(".about-button");
    if (pulse) gsap.to(pulse, { boxShadow: "0 0 0 12px rgba(212,43,114,0)", duration: 1.6, repeat: -1, ease: "sine.out", yoyo: true });
    window.addEventListener("load", refresh);
    ScrollTrigger.refresh();
    }, scope);
    return () => {
      window.removeEventListener("load", refresh);
      buttonListeners.forEach((remove) => remove());
      marqueeListeners.forEach((remove) => remove());
      parallaxMm.revert();
      ctx.revert();
    };
  }, []);

  return <span className="about-progress" ref={root} aria-hidden="true" />;
}
