"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { productImageAlt } from "@/lib/image-alt";
import type { CartOfferContext } from "@/lib/cart";
import { useStorefrontCommerce } from "@/src/components/Storefront/StorefrontCommerceProvider";
import { useFixedPriceOfferScope } from "@/src/components/Offers/FixedPriceOfferScope";
import type { CatalogProduct, CatalogSize } from "@/types/catalog";

import styles from "./collection.module.css";

const rupees = (value: number) =>
  "₹" + value.toLocaleString("en-IN", { maximumFractionDigits: 2 });

export default function CollectionCard({
  product,
  rank,
}: {
  product: CatalogProduct;
  rank?: number;
}) {
  const commerce = useStorefrontCommerce();
  const offer = useFixedPriceOfferScope();
  const [index, setIndex] = useState(0);
  const [sizesOpen, setSizesOpen] = useState(false);

  const [hovering, setHovering] = useState(false);

  const images = product.images?.length ? product.images : [product.image1].filter(Boolean);
  const current = index < images.length ? index : 0;
  const wished = commerce.isWishlisted(product);
  const move = (step: number) => setIndex((current + step + images.length) % images.length);

  /* Mouse card par ho to photo apne aap badalti hai. */
  useEffect(() => {
    if (!hovering || images.length < 2) return;
    const timer = setTimeout(() => setIndex((current + 1) % images.length), 1200);
    return () => clearTimeout(timer);
  }, [hovering, current, images.length]);

  const offerContext: CartOfferContext | null = offer
    ? {
        offerId: offer._id,
        offerType: "fixed_price_bundle",
        source: "fixed_price_bundle",
        offerName: offer.name,
        requiredQuantity: Number(offer.buyQuantity || 1),
        fixedPrice: Number(offer.fixedPrice || 0),
      }
    : null;

  const addSize = (size: CatalogSize) => {
    setSizesOpen(false);
    void commerce.addVariantToCart({
      productId: product.productId,
      colorId: product.colorId,
      sizeId: size.id,
      name: product.name,
      colorName: product.colorName,
      sizeLabel: size.label,
      image: product.image1,
      quantity: 1,
      offerContext,
    });
  };

  const href = `/product/${encodeURIComponent(product.slug)}`;

  return (
    <article className={styles.card}>
      <div
        className={styles.media}
        data-open={sizesOpen ? "true" : undefined}
        onPointerEnter={(event) => event.pointerType === "mouse" && setHovering(true)}
        onPointerLeave={(event) => {
          if (event.pointerType !== "mouse") return;
          setHovering(false);
          setIndex(0);
        }}
      >
        <Link href={href} aria-label={product.name} className={styles.mediaLink}>
          {images.length ? (
            images.map((image, i) => (
              <img
                key={image + i}
                src={image}
                alt={i === current ? productImageAlt(product, image, product.name, "HivraSoft product") : ""}
                loading="lazy"
                className={styles.photo}
                data-active={i === current ? "true" : undefined}
              />
            ))
          ) : (
            <span className={styles.noImage}>No image</span>
          )}
        </Link>

        {rank ? <span className={styles.rank}>#{rank}</span> : null}

        <button
          type="button"
          className={styles.heart}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          disabled={commerce.isWishlistBusy(product)}
          onClick={() => void commerce.toggleWishlist(product)}
        >
          {wished ? "♥" : "♡"}
        </button>

        {images.length > 1 ? (
          <>
            <button type="button" className={`${styles.arrow} ${styles.prev}`} aria-label="Previous photo" onClick={() => move(-1)}>‹</button>
            <button type="button" className={`${styles.arrow} ${styles.next}`} aria-label="Next photo" onClick={() => move(1)}>›</button>
            <div className={styles.dots} aria-hidden="true">
              {images.map((image, i) => (
                <span key={image + i} data-active={i === current ? "true" : undefined} />
              ))}
            </div>
          </>
        ) : null}

        <button type="button" className={styles.plus} aria-label="Select size" aria-expanded={sizesOpen} onClick={() => setSizesOpen(!sizesOpen)}>
          {sizesOpen ? "×" : "+"}
        </button>

        {product.sizes.length ? (
          <div className={styles.quickAdd}>
            <p>
              <strong>Quick add · Select size</strong>
              <span>{product.colorName}</span>
            </p>
            <div>
              {product.sizes.map((size) => (
                <button key={size.id} type="button" disabled={size.stock <= 0} onClick={() => addSize(size)}>
                  {size.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <Link href={href} className={styles.info}>
        <h3>{product.name}</h3>
        {product.tagline ? <p className={styles.tagline}>{product.tagline}</p> : null}
        <p className={styles.price}>
          <strong>{rupees(product.showPrice)}</strong>
          {product.originalPrice > product.showPrice && product.showPrice > 0 ? (
            <>
              <s>{rupees(product.originalPrice)}</s>
              <em>{product.discountPercent > 0 ? `${product.discountPercent}% off` : ""}</em>
            </>
          ) : null}
        </p>
      </Link>
    </article>
  );
}
