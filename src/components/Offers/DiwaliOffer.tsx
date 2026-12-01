"use client";

import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown, ShieldCheck, ShoppingBag } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { DIWALI_OFFER_CONFIG as campaign } from "@/lib/diwali-offer-config";
import { getDiwaliProgress, type DiwaliCode } from "@/lib/diwali-offer";
import styles from "./DiwaliOffer.module.css";

type Props = {
  /** Product purchase subtotal, BEFORE GST and delivery. Never cart.total. */
  subtotal: number;
  productIds: string[];
  appliedCode: string;
  paymentMethod?: "online" | "cod";
  onAutoApply?: (code: string) => Promise<void>;
  applying?: boolean;
  compact?: boolean;
};

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const CRACKER_SPARKS = 26;

function GiftBox({ green = false, small = false }: { green?: boolean; small?: boolean }) {
  return (
    <Image
      src={green ? "/images/offers/christmas-gift-green.webp" : "/images/offers/christmas-gift-red.webp"}
      alt=""
      width={320}
      height={320}
      sizes={green ? "146px" : small ? "28px" : "98px"}
      className={`${styles.giftBox} ${small ? styles.smallGift : ""}`}
    />
  );
}

export default function DiwaliOffer({ subtotal, productIds, appliedCode, paymentMethod, onAutoApply, applying = false, compact = false }: Props) {
  const [codes, setCodes] = useState<DiwaliCode[]>([]);
  const [celebrating, setCelebrating] = useState(false);
  const [giftOpened, setGiftOpened] = useState(false);
  const celebrationDialog = useRef<HTMLDialogElement>(null);
  const celebrationCard = useRef<HTMLButtonElement>(null);
  const celebrationPop = useRef<HTMLSpanElement>(null);
  const [expanded, setExpanded] = useState(true);
  const attempted = useRef("");
  const applyRef = useRef(onAutoApply);
  useEffect(() => { applyRef.current = onAutoApply; }, [onAutoApply]);

  useEffect(() => {
    if (!campaign.enabled) return;
    const controller = new AbortController();
    let loading = false;
    async function load() {
      if (loading) return;
      loading = true;
      try {
        const result = await apiFetch<{ codes?: DiwaliCode[] }>("/api/discounts/active", { signal: controller.signal });
        if (!controller.signal.aborted) setCodes(Array.isArray(result.codes) ? result.codes : []);
      } catch {
        if (!controller.signal.aborted) setCodes([]);
      } finally { loading = false; }
    }
    void load();
    const timer = window.setInterval(() => { void load(); }, campaign.refreshIntervalMs);
    const refresh = () => { void load(); };
    window.addEventListener("focus", refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const { matched, target, remaining, percentage } = getDiwaliProgress(codes, subtotal, productIds);
  const normalizedCode = appliedCode.trim().toUpperCase();
  // The qualifying campaign replaces regular coupons; the two cannot combine.
  const eligible = Boolean(matched) && paymentMethod !== "cod";
  const autoCode = matched?.code ?? "";
  const autoKey = `${autoCode}:${subtotal}:${normalizedCode}`;

  useEffect(() => {
    if (!autoCode || normalizedCode === autoCode.toUpperCase() || applying || !applyRef.current ||
      attempted.current === autoKey) return;
    attempted.current = autoKey;
    void applyRef.current(autoCode);
  }, [autoCode, applying, normalizedCode, autoKey]);

  // Replay on each new slab / requalification, not every render in a slab.
  const celebrationKey = eligible ? matched?._id || matched?.code : "";
  useEffect(() => {
    if (!celebrationKey) return;
    const start = window.setTimeout(() => {
      setGiftOpened(false);
      setCelebrating(true);
    }, 0);
    return () => {
      window.clearTimeout(start);
      setCelebrating(false);
    };
  }, [celebrationKey]);

  useEffect(() => {
    const dialog = celebrationDialog.current;
    if (!celebrating || !dialog) return;
    dialog.showModal();
    const context = gsap.context(() => {
      const card = celebrationCard.current;
      const pop = celebrationPop.current;
      if (!card || !pop || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const gift = card.querySelector("img");
      const sparks = dialog.querySelectorAll<HTMLElement>("[data-cracker-spark]");
      const radius = Math.min(window.innerWidth, window.innerHeight, 720) * 0.27;
      const angle = (index: number) => (index / CRACKER_SPARKS) * Math.PI * 2;
      const distance = (index: number) => radius * (0.55 + ((index * 7) % 11) / 22);
      gsap.timeline()
        .set(card, { opacity: 0, scale: 0.82, y: 12 })
        .fromTo(pop, { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 0.95, duration: 0.1, ease: "power2.out" })
        .to(pop, { opacity: 0, scale: 1.45, duration: 0.24, ease: "power2.out" })
        .set(sparks, { opacity: 1, rotation: (index: number) => index * 360 / CRACKER_SPARKS }, 0.06)
        .to(sparks, {
          x: (index: number) => Math.cos(angle(index)) * distance(index),
          y: (index: number) => Math.sin(angle(index)) * distance(index),
          scale: 0.3,
          duration: 0.46,
          ease: "power3.out",
        }, 0.06)
        .to(sparks, { opacity: 0, duration: 0.24, ease: "power1.in" }, 0.28)
        .addLabel("reveal")
        .to(card, { opacity: 1, scale: 1, y: 0, duration: 0.38, ease: "back.out(1.7)" }, "reveal")
        .from(gift, { scale: 0.6, rotation: -20, y: 12, duration: 0.52, ease: "back.out(2.1)" }, "reveal");
    }, dialog);
    return () => {
      context.revert();
      dialog.close();
    };
  }, [celebrating, celebrationKey]);

  if (!target) return null;
  const cod = paymentMethod === "cod";
  const message = !matched ? `Add ${rupees(remaining)} more to unlock the Christmas Surprise Gift offer` : cod ? "Please select Pay Online to avail this offer" : "You are eligible for the Surprise Gift!";
  const status = !matched ? `${rupees(remaining)} away` : cod ? "Pay online" : "Unlocked";

  return (
    <section className={`${styles.card} ${compact ? styles.compact : ""}`} aria-label={campaign.title}>
      <div className={styles.largeHeading}>
        <div className={styles.giftArt}><span className={styles.starOne}>✦</span><span className={styles.starTwo}>✧</span><GiftBox /></div>
        <div className={styles.headingCopy}>
          <span className={styles.badge}>{campaign.badge}</span>
          <h3>{campaign.title}</h3>
          <p className={matched ? styles.unlockedMessage : ""} aria-live="polite">{message}</p>
        </div>
      </div>
      <button className={styles.compactHeading} type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
        <GiftBox small /><span>{campaign.title}</span><span className={styles.status}>{status}</span><ChevronDown size={14} className={expanded ? styles.chevronOpen : ""} />
      </button>
      <div className={`${styles.content} ${!expanded ? styles.collapsed : ""}`}>
        <p className={`${styles.compactMessage} ${matched ? styles.unlockedMessage : ""}`} aria-live="polite">{message}</p>
        <div className={styles.progress} role="progressbar" aria-label="Christmas Surprise Gift purchase subtotal progress" aria-valuenow={Math.round(percentage)} aria-valuemin={0} aria-valuemax={100} aria-valuetext={`${rupees(subtotal)} of ${rupees(target.minAmount)} before GST and delivery`}>
          <span style={{ width: `${percentage}%` }} />
        </div>
        <div className={styles.amounts}><strong>{rupees(subtotal)} / {rupees(target.minAmount)}</strong><span>{matched ? <><Check size={13} /> Slab unlocked</> : `${rupees(remaining)} more to go`}</span></div>
        {matched ? (
          <p className={styles.paymentNote}>{cod ? "Choose UPI, card, net banking or wallet at checkout." : `Complete online payment for a chance to win ${campaign.prize}.`}</p>
        ) : (
          <Link className={styles.shopButton} href={campaign.shopHref}><ShoppingBag size={17} /><span>Shop More</span><ArrowRight size={17} /></Link>
        )}
        <div className={styles.footer}><ShieldCheck size={11} /><span>Online payment only</span><span className={styles.dot}>·</span><span>Valid for a limited time</span></div>
        <p className={styles.finePrint}>Lucky draw prize. Purchase subtotal excludes GST & delivery.</p>
      </div>
      {celebrating && celebrationKey && (
        <dialog
          ref={celebrationDialog}
          className={styles.celebration}
          aria-label="Christmas Surprise Gift unlocked"
          onClick={() => setCelebrating(false)}
          onCancel={(event) => {
            event.preventDefault();
            setCelebrating(false);
          }}
        >
          <span ref={celebrationPop} className={styles.celebrationPop} aria-hidden="true">✦</span>
          <span className={styles.crackerSparks} aria-hidden="true">
            {Array.from({ length: CRACKER_SPARKS }, (_, index) => (
              <span key={index} data-cracker-spark />
            ))}
          </span>
          <button
            ref={celebrationCard}
            type="button"
            className={styles.celebrationCard}
            aria-label={giftOpened ? "Close surprise gift" : "Open surprise gift"}
            onClick={(event) => {
              if (giftOpened) return;
              event.stopPropagation();
              setGiftOpened(true);
            }}
          >
            {giftOpened ? (
              <>
                <span className={styles.openGiftLid}><GiftBox green /></span>
                <span className={styles.openGiftBase}><GiftBox green /></span>
                <span className={styles.giftRevealed}>
                  <strong>You are eligible for the Surprise Gift!</strong>
                  <span>Pay online to enter the lucky draw.</span>
                </span>
              </>
            ) : <GiftBox green />}
            <span className={styles.giftLights} aria-hidden="true">
              <span>✦</span><span>✧</span><span>✦</span><span>✧</span>
            </span>
          </button>
        </dialog>
      )}
    </section>
  );
}
