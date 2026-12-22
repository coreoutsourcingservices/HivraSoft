import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { SUPPORT_PHONE, SUPPORT_PHONE_HREF } from "@/lib/storefront-contact";

import { getCachedActiveCategoryTree } from "@/src/services/storefront-fast";

import NewsletterForm from "./NewsletterForm";

import {
  type StorefrontCategoryNode,
} from "@/src/services/categories";

import type {
  ReactNode,
} from "react";

/* =========================================================
   TYPES
========================================================= */

type FooterLink = {
  id: string;
  name: string;
  href: string;
};

/* =========================================================
   CUSTOMER SUPPORT
========================================================= */

const CUSTOMER_SUPPORT = [
  {
    name: "Privacy",
    href: "/privacy",
  },
  {
    name: "Size Guide",
    href: "/size-guide",
  },
  {
    name: "Returns & Exchanges",
    href: "/returns",
  },
  {
    name: "Shipping Information",
    href: "/shipping",
  },
  {
    name: "FAQ",
    href: "/faq",
  },
  {
    name: "Contact Us",
    href: "/contact",
  },
  {
    name: "About Us",
    href: "/about-us",
  },
];

const POPULAR_SEARCHES = [
  {
    title: "Women - Innerwear",
    href: "/women",
    keywords: [
      "Bra Extender",
      "3 Hook Bra Extender",
      "Black Bra Hook Extender",
      "Nude Bra Extender",
      "Non Padded Bra",
      "Everyday Bra Women",
      "Full Coverage Bra",
      "Sports Bra Women",
      "Racerback Sports Bra",
      "Wirefree Bra Women",
      "Bra Panty Set Women",
      "Red Bra Panty Set",
      "Black Lingerie Set",
      "Cotton Bikini Panty",
      "Seamless Underwear Women",
      "Everyday Panty Women",
      "Hipster Panty Women",
      "Full Coverage Panty Women",
      "Women Thong Panty",
      "Sexy Lingerie Set",
      "Satin Babydoll Nighty",
    ],
  },
  {
    title: "Women - Bra",
    href: "/women/bra",
    keywords: [
      "Backless Bra",
      "Lace Bra",
      "Front Open Bra",
      "Mesh Bra",
      "Strappy Bra",
      "Open Cup Bra",
      "Peekaboo Bra",
      "Cut Out Bra",
      "Cage Bra",
      "Harness Bra",
      "Underboob Bra",
      "Deep Neck Bra",
      "Open Back Bra",
      "Barely There Bra",
      "Micro Bra",
      "Slingshot Bra",
      "Wet Look Bra",
      "Fishnet Bra",
      "Sexy Bralette",
      "See Through Mesh Bralette",
    ],
  },
  {
    title: "Women - Panties",
    href: "/women/panty",
    keywords: [
      "Sheer Panties",
      "See Through Panties",
      "Mesh Panties",
      "Strappy Panties",
      "Cut Out Panties",
      "Open Back Panties",
      "G String Underwear",
      "Micro Thong",
      "Barely There Panties",
      "Cheeky Underwear",
      "Lace Crotchless Panties",
      "Transparent Mesh Panties",
      "Cut Out Lace Panties",
      "Open Back Lace Panties",
      "Sheer Mesh Low Rise Panties",
      "Translucent Lace Thong",
      "Seamless Micro Thong",
      "Minimalist String Panties",
      "Micro Lace Cheekies",
      "Low Rise Lace Thong Pack",
    ],
  },
  {
    title: "Men - Innerwear",
    href: "/men",
    keywords: [
      "Men Thong Underwear",
      "Men Bikini Briefs",
      "Men Briefs",
      "Cotton Briefs Men",
      "Micro Modal Underwear Men",
      "Micro Modal Briefs",
      "Premium Men Underwear",
      "Men Trunks",
      "Microfiber Trunks Men",
      "Sports Trunks Men",
      "Men Sexy Underwear",
      "Transparent Briefs Men",
      "Men See Through Briefs",
      "Men Pouch Briefs",
      "3D Pouch Briefs Men",
      "Antibacterial Underwear Men",
      "Low Rise Briefs Men",
      "Men G String",
      "Men Jockstrap",
      "Bulge Enhancing Underwear",
      "Men Satin Underwear",
      "Anatomical Pouch Briefs",
      "Men Lace Briefs",
      "Men Pouch Thong",
      "Men String Briefs",
      "Men Low Rise Thong",
      "Men Silk Briefs",
      "Sheer Men Underwear",
      "Mesh Men Briefs",
      "Men Micro Thong",
      "Men Bikini Thong",
      "Transparent Men Underwear",
      "Enhancing Pouch Underwear",
      "Men Bulge Briefs",
      "Anatomical Pouch Underwear",
    ],
  },
  {
    title: "Premium / Trending Fabrics",
    href: "/women",
    keywords: [
      "Micro Modal Underwear",
      "Bamboo Underwear",
      "Antibacterial Underwear",
      "Breathable Underwear",
      "Seamless Underwear",
      "Stretchable Underwear",
      "Premium Lingerie",
      "Eco Friendly Underwear",
    ],
  },
];

/* =========================================================
   HELPERS
========================================================= */

function cleanSlug(
  value: string,
) {
  return String(
    value || "",
  )
    .trim()
    .toLowerCase()
    .replace(
      /^\/+|\/+$/g,
      "",
    );
}

function categoryHref(
  slugs: string[],
) {
  return `/${slugs
    .filter(Boolean)
    .map(
      encodeURIComponent,
    )
    .join("/")}`;
}

/* =========================================================
   COLLECT SUBCATEGORIES
========================================================= */

function collectSubCategoryLinks(
  root: StorefrontCategoryNode,
): FooterLink[] {
  const links:
    FooterLink[] = [];

  function walk(
    node: StorefrontCategoryNode,
    parentSlugs: string[],
  ) {
    const currentPath = [
      ...parentSlugs,
      node.slug,
    ];

    links.push({
      id:
        node.id,

      name:
        node.name,

      href:
        categoryHref(
          currentPath,
        ),
    });

    node.children.forEach(
      (
        child,
      ) => {
        walk(
          child,
          currentPath,
        );
      },
    );
  }

  root.children.forEach(
    (
      child,
    ) => {
      walk(
        child,
        [
          root.slug,
        ],
      );
    },
  );

  return links;
}

/* =========================================================
   FOOTER
========================================================= */

// This artwork is decorative; keep it out of the content image/ALT list.
const newsletterImage = getImageProps({
  src: "/images/footer/footer-newsletter.png", alt: "", width: 960, height: 320,
}).props;
const newsletterBackground = newsletterImage.srcSet ? "image-set(" + newsletterImage.srcSet
  .split(", ").map(candidate => {
    const [url, resolution] = candidate.split(" ");
    return 'url("' + url + '") ' + resolution;
  }).join(", ") + ")" : 'url("' + newsletterImage.src + '")';

export default async function Footer() {
  /* =======================================================
     SERVER SIDE CATEGORY FETCH
  ======================================================= */

  const categoryTree =
    await getCachedActiveCategoryTree();

  /* =======================================================
     ACTIVE ROOT CATEGORIES
  ======================================================= */

  const categories =
    categoryTree
      .filter(
        (
          category,
        ) =>
          category.isActive &&
          category.parent ===
            null,
      )
      .sort(
        (
          first,
          second,
        ) =>
          first.sortOrder -
            second.sortOrder ||
          first.name.localeCompare(
            second.name,
          ),
      );

  /* =======================================================
     MORE CATEGORY
  ======================================================= */

  const moreCategory =
    categories.find(
      (
        category,
      ) =>
        cleanSlug(
          category.slug,
        ) ===
        "more",
    ) ||
    null;

  /* =======================================================
     QUICK LINKS
  ======================================================= */

  const quickLinks:
    FooterLink[] =
    [];

  categories.forEach(
    (
      category,
    ) => {
      if (
        cleanSlug(
          category.slug,
        ) ===
        "more"
      ) {
        return;
      }

      quickLinks.push({
        id:
          category.id,

        name:
          category.name,

        href:
          categoryHref([
            category.slug,
          ]),
      });
    },
  );

  if (
    moreCategory
  ) {
    moreCategory.children.forEach(
      (
        child,
      ) => {
        quickLinks.push({
          id:
            `more-${child.id}`,

          name:
            child.name,

          href:
            categoryHref([
              moreCategory.slug,
              child.slug,
            ]),
        });
      },
    );
  }

  /* =======================================================
     SHOP CATEGORIES
  ======================================================= */

  const allShopLinks:
    FooterLink[] =
    [];

  categories.forEach(
    (
      root,
    ) => {
      if (
        cleanSlug(
          root.slug,
        ) ===
        "more"
      ) {
        return;
      }

      allShopLinks.push(
        ...collectSubCategoryLinks(
          root,
        ),
      );
    },
  );

  /* =======================================================
     REMOVE DUPLICATES
  ======================================================= */

  const uniqueShopLinks =
    new Map<
      string,
      FooterLink
    >();

  allShopLinks.forEach(
    (
      link,
    ) => {
      if (
        !uniqueShopLinks.has(
          link.href,
        )
      ) {
        uniqueShopLinks.set(
          link.href,
          link,
        );
      }
    },
  );

  const shopCategories =
    Array.from(
      uniqueShopLinks.values(),
    );

  return (
    <footer
      className="w-full overflow-hidden bg-[#FFFDFC] text-[#302527]"
    >
      {/* ===================================================
          NEWSLETTER HERO
      =================================================== */}

      <section
        className="relative w-full overflow-hidden border-t border-[#F2D7DA] bg-[#FBE9E6]"
      >
        {/* BACKGROUND */}

        <div
          className="absolute inset-0"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: newsletterBackground }}
          />

          <div
            className="absolute inset-y-0 left-1/2 w-[65%] -translate-x-1/2 bg-gradient-to-r from-transparent via-[#FFF8F5]/80 to-transparent max-md:w-full max-md:via-[#FFF8F5]/88"
          />
        </div>

        {/* CONTENT */}

        <div
          className="relative z-10 mx-auto flex min-h-[350px] max-w-[1600px] items-center justify-center px-4 py-7 sm:min-h-[370px] sm:px-6 lg:min-h-[390px] lg:px-8"
        >
          <div
            className="w-full max-w-[610px] text-center"
          >
            <p
              className="text-[8px] font-semibold uppercase tracking-[0.38em] text-[#B84058] sm:text-[9px]"
            >
              Stay In The Loop
            </p>

            <h2
              className="mt-3 font-serif text-[26px] leading-[1.06] tracking-[-0.03em] text-[#2B2224] sm:text-[34px] md:text-[39px] lg:text-[43px]"
            >
              Special Offers,
              New Launches

              <br />

              & More Goodness!
            </h2>

            <p
              className="mx-auto mt-4 max-w-[485px] text-[10px] leading-5 text-[#675D5F] sm:text-[12px]"
            >
              Subscribe to get exclusive
              offers, style updates and
              feel-good fashion stories
              from Hivra Soft.
            </p>

            <NewsletterForm />
          </div>
        </div>
      </section>

      <section
        aria-label="Popular searches"
        className="bg-[#FFFDFC] px-4 py-6 sm:px-6 lg:px-8"
      >
        <div className="mx-auto w-full max-w-[1500px] rounded-2xl border border-[#F1D9DC] bg-[#FFFDFC] px-4 py-5 sm:px-6 sm:py-6">
          <h2 className="text-center text-[16px] font-semibold text-[#A62B47] sm:text-[18px]">
            Discover Your Everyday Comfort
          </h2>
          <div className="mt-5 space-y-3">
            {POPULAR_SEARCHES.map(({ title, href, keywords }) => (
              <div key={title}>
                <h3 className="text-[12px] font-semibold italic text-[#A62B47] sm:text-[13px]">
                  {title}
                </h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {keywords.map(keyword => (
                    <li key={keyword} className="max-w-full">
                      <Link
                        href={href}
                        prefetch={false}
                        className="group relative inline-flex max-w-full overflow-hidden rounded-full border border-[#E9CDD3] bg-white px-3 py-2 text-[11px] font-medium italic leading-4 text-[#655A5C] transition-colors duration-500 hover:border-[#DA8DA3] hover:text-[#92243F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9547A] focus-visible:ring-offset-2 motion-reduce:transition-none sm:text-[12px]"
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
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================
          MAIN FOOTER
      =================================================== */}

      <section
        className="border-t border-[#F1D9DC] bg-[#FFFDFC] px-4 py-8 sm:px-6 sm:py-9 lg:px-8 lg:py-10"
      >
        <div
          className="mx-auto grid w-full max-w-[1200px] items-start gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-[1.15fr_.75fr_1.6fr_1fr_1.25fr] lg:gap-x-5"
        >
          {/* =================================================
              BRAND
          ================================================= */}

          <div
            className="min-w-0 text-center sm:col-span-2 lg:col-span-1 lg:text-left"
          >
            {/* LOGO */}

            <Link
              href="/"
              className="flex w-full justify-center lg:w-auto lg:justify-start"
            >
              <Image
                src="/images/logos/hivra-desktop.png.png"
                alt="HivraSoft"
                width={230}
                height={62}
                className="h-auto w-[190px] sm:w-[205px] lg:w-[185px]"
              />
            </Link>

            {/* TAGLINE */}

            <p
              className="mt-5 text-[8px] font-bold uppercase tracking-[0.30em] text-[#A52C47]"
            >
              Fashion Lives In Kindness
            </p>

            {/* DESCRIPTION */}

            <p
              className="mx-auto mt-4 max-w-[320px] text-[11px] leading-6 text-[#65595B] lg:mx-0"
            >
              Hivra Soft brings you
              comfortable, stylish and
              confidence-boosting
              innerwear and apparel for
              every you. Because feeling
              good is always in fashion.
            </p>

            {/* SOCIAL ICONS */}

            <div
              className="mt-5 flex flex-wrap justify-center gap-2.5 lg:justify-start"
            >
              <SocialLink
                href="https://www.instagram.com/hivrasoft/"
                label="Instagram"
              >
                <Image src="/images/social/instagram.png" alt="" width={20} height={20} className="h-5 w-5 object-contain" />
              </SocialLink>

              <SocialLink
                href="https://www.facebook.com/hivrasoft/"
                label="Facebook"
              >
                <Image src="/images/social/facebook.png" alt="" width={20} height={20} className="h-5 w-5 object-contain" />
              </SocialLink>

              <SocialLink
                href="https://www.youtube.com/@HivraSoft"
                label="YouTube"
              >
                <Image src="/images/social/youtube.png" alt="" width={20} height={20} className="h-5 w-5 object-contain" />
              </SocialLink>

              <SocialLink
                href="https://in.pinterest.com/HivraSoft/"
                label="Pinterest"
              >
                <Image src="/images/social/pinterest.png" alt="" width={20} height={20} className="h-5 w-5 object-contain" />
              </SocialLink>
            </div>
          </div>

          {/* =================================================
              QUICK LINKS
          ================================================= */}

          <DynamicFooterColumn
            title="Quick Links"
            links={[
              ...quickLinks.filter(
                (
                  link,
                ) =>
                  link.href !==
                  "/blog",
              ),

              {
                id:
                  "footer-blog",

                name:
                  "Blog",

                href:
                  "/blog",
              },
              {
                id:
                  "footer-about",

                name:
                  "About Us",

                href:
                  "/about-us",
              },
            ]}
          />

          {/* =================================================
              SHOP CATEGORIES
          ================================================= */}

          <DynamicFooterColumn
            title="Shop Categories"
            links={
              shopCategories
            }
            columns={2}
          />

          {/* =================================================
              MOBILE ONLY

              LEFT:
              CUSTOMER SUPPORT

              RIGHT:
              CONTACT US
          ================================================= */}

          <div
            className="w-full min-w-0 max-w-full sm:col-span-2 lg:hidden"
          >
            <div
              className="grid w-full min-w-0 grid-cols-1 gap-x-5 gap-y-7 min-[480px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-x-8"
            >
              {/* =============================================
                  LEFT - CUSTOMER SUPPORT
              ============================================= */}

              <div
                className="min-w-0"
              >
                <FooterTitle>
                  Customer Support
                </FooterTitle>

                <ul
                  className="mt-5 flex min-w-0 flex-col gap-2.5"
                >
                  {CUSTOMER_SUPPORT.map(
                    (
                      link,
                    ) => (
                      <li
                        key={`mobile-support-${link.name}`}
                        className="min-w-0"
                      >
                        <Link
                          href={
                            link.href
                          }
                          className="block min-w-0 break-words text-[8.5px] leading-[1.55] text-[#655A5C] transition hover:text-[#B32E4D] hover:underline hover:underline-offset-2 min-[390px]:text-[9.5px] sm:text-[11px]"
                        >
                          {
                            link.name
                          }
                        </Link>
                      </li>
                    ),
                  )}
                </ul>
              </div>

              {/* =============================================
                  RIGHT - CONTACT US
              ============================================= */}

              <div
                className="min-w-0"
              >
                <FooterTitle>
                  Contact Us
                </FooterTitle>

                <div
                  className="mt-5 flex min-w-0 flex-col gap-3"
                >
                  {/* CALL */}

                  <MobileContactItem
                    icon={
                      <PhoneIcon />
                    }
                  >
                    <span className="flex flex-wrap items-baseline gap-x-1">
                    <strong>
                      Call Us:-
                    </strong>

                    <a
                      href={SUPPORT_PHONE_HREF}
                      className="break-words font-semibold"
                    >
                      {SUPPORT_PHONE}
                    </a>
                    </span>
                  </MobileContactItem>

                  {/* EMAIL */}

                  <MobileContactItem
                    icon={
                      <MailIcon />
                    }
                  >
                    <ContactDetails label="Email:-">
<a
                      href="mailto:support@hivrasoft.com"
                      className="block break-all font-semibold"
                    >
                      support@hivrasoft.com
                    </a>
                    <a href="mailto:hivrasoft@gmail.com" className="block break-all font-semibold">
                      hivrasoft@gmail.com
                    </a>
</ContactDetails>
                  </MobileContactItem>

                  {/* ADDRESS */}

                  <MobileContactItem
                    icon={
                      <LocationIcon />
                    }
                  >
                    <ContactDetails label="Address:-">
  <span>E 2, Sector 63, Noida, <span className="whitespace-nowrap">Uttar Pradesh</span>, 201301</span>
</ContactDetails>
                  </MobileContactItem>
                  <MobileContactItem icon={<MailIcon />}>
                    <strong>GSTIN:-</strong>
                    <span className="break-words">09AMDPG3184E2Z7</span>
                  </MobileContactItem>
                </div>
              </div>
            </div>
          </div>

          {/* =================================================
              DESKTOP CUSTOMER SUPPORT
          ================================================= */}

          <div
            className="hidden min-w-0 lg:block"
          >
            <StaticFooterColumn
              title="Customer Support"
              links={
                CUSTOMER_SUPPORT
              }
            />
          </div>

          {/* =================================================
              DESKTOP CONTACT
          ================================================= */}

          <div
            className="hidden min-w-0 lg:block"
          >
            <FooterTitle>
              Contact Us
            </FooterTitle>

            <div
              className="mt-5 space-y-5"
            >
              <ContactItem
                icon={
                  <PhoneIcon />
                }
              >
                <span className="flex flex-wrap items-baseline gap-x-1">
                <strong>
                  Call Us:-
                </strong>

                <a
                  href={SUPPORT_PHONE_HREF}
                  className="font-semibold"
                >
                  {SUPPORT_PHONE}
                </a>
                </span>
              </ContactItem>

                  <ContactItem
                    icon={
                      <MailIcon />
                    }
                  >
                <ContactDetails label="Email:-">
<a
                  href="mailto:support@hivrasoft.com"
                  className="block break-all font-semibold"
                >
                  support@hivrasoft.com
                </a>
                  <a href="mailto:hivrasoft@gmail.com" className="block break-all font-semibold">
                    hivrasoft@gmail.com
                  </a>
</ContactDetails>
              </ContactItem>

              <ContactItem
                icon={
                  <LocationIcon />
                }
              >
                <ContactDetails label="Address:-">
  <span>E 2, Sector 63, Noida, <span className="whitespace-nowrap">Uttar Pradesh</span>, 201301</span>
</ContactDetails>
              </ContactItem>

              <ContactItem icon={<MailIcon />}>
                <strong>GSTIN:-</strong>
                <span className="break-words">09AMDPG3184E2Z7</span>
              </ContactItem>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================
          BENEFITS
      =================================================== */}

      <section
        className="border-y border-[#EFD4D7] bg-[#FFF6F3] px-4 py-5 sm:px-6 lg:px-8"
      >
        <div
          className="mx-auto grid max-w-[1450px] grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4"
        >
          <Benefit
            icon={
              <TruckIcon />
            }
            title="Free Shipping"
            subtitle="On eligible orders — see shipping policy"
          />

          <Benefit
            icon={
              <PackageIcon />
            }
            title="Cash On Delivery"
            subtitle="Available"
          />

          <Benefit
            icon={
              <RefreshIcon />
            }
            title="Damaged or Wrong Item?"
            subtitle="Report within 48 hours"
          />

          <Benefit
            icon={
              <ShieldIcon />
            }
            title="100% Secure"
            subtitle="Payments"
          />
        </div>
      </section>

      {/* ===================================================
          BOTTOM BAR
      =================================================== */}

      <section
        className="bg-gradient-to-r from-[#C8818C] via-[#D39AA1] to-[#C8818C] px-4 py-4 text-white sm:px-6 lg:px-8"
      >
        <div
          className="mx-auto flex max-w-[1450px] flex-col items-center justify-between gap-3 text-center lg:flex-row lg:text-left"
        >
          <p
            className="text-[8px] text-white/95 sm:text-[9px]"
          >
            © 2026 Hivra Soft.
            All rights reserved.
          </p>

          <div
            className="flex flex-wrap justify-center gap-x-4 gap-y-2"
          >
            <BottomLink
              href="/privacy-policy"
            >
              Privacy Policy
            </BottomLink>

            <BottomLink
              href="/about-us"
            >
              About Us
            </BottomLink>

            <BottomLink
              href="/terms"
            >
              Terms & Conditions
            </BottomLink>

            <BottomLink
              href="/returns"
            >
              Return Policy
            </BottomLink>

            <BottomLink
              href="/shipping"
            >
              Shipping Policy
            </BottomLink>

            <BottomLink
              href="/sitemap.xml"
            >
              Sitemap
            </BottomLink>
          </div>

          <p
            className="text-[8px] text-white/95 sm:text-[9px]"
          >
            Made with ♡ for a
            kinder, more confident
            you.
          </p>
        </div>
      </section>
    </footer>
  );
}

/* =========================================================
   DYNAMIC COLUMN
========================================================= */

function DynamicFooterColumn({
  title,
  links,
  columns = 1,
}: {
  title:
    string;

  links:
    FooterLink[];

  columns?:
    1 | 2;
}) {
  return (
    <div
      className="min-w-0"
    >
      <FooterTitle centered={columns === 2}>
        {title}
      </FooterTitle>

      {links.length >
      0 ? (
        <ul
          className={`
            mt-5

            ${
              columns ===
              2
                ? `
                  grid

                  grid-cols-2

                  gap-x-5
                  gap-y-2.5

                  lg:gap-x-3
                `
                : `
                  flex

                  flex-col

                  gap-2.5
                `
            }
          `}
        >
          {links.map(
            (
              link,
            ) => (
              <li
                key={`${title}-${link.id}`}
                className="min-w-0"
              >
                <Link
                  href={
                    link.href
                  }
                  className="block min-h-[18px] break-words text-[10px] leading-[1.5] text-[#655A5C] hover:text-[#B32E4D] hover:underline hover:underline-offset-2 sm:text-[11px] lg:text-[10px] xl:text-[11px]"
                >
                  {
                    link.name
                  }
                </Link>
              </li>
            ),
          )}
        </ul>
      ) : (
        <p
          className="mt-5 text-[10px] text-black/35"
        >
          No categories available.
        </p>
      )}
    </div>
  );
}

/* =========================================================
   STATIC COLUMN
========================================================= */

function StaticFooterColumn({
  title,
  links,
}: {
  title:
    string;

  links: {
    name:
      string;

    href:
      string;
  }[];
}) {
  return (
    <div
      className="min-w-0"
    >
      <FooterTitle>
        {title}
      </FooterTitle>

      <ul
        className="mt-5 flex flex-col gap-2.5"
      >
        {links.map(
          (
            link,
          ) => (
            <li
              key={`${title}-${link.name}`}
            >
              <Link
                href={
                  link.href
                }
                className="block min-h-[18px] text-[10px] leading-[1.5] text-[#655A5C] hover:text-[#B32E4D] hover:underline hover:underline-offset-2 sm:text-[11px] xl:text-[12px]"
              >
                {
                  link.name
                }
              </Link>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}

/* =========================================================
   FOOTER TITLE
========================================================= */

function FooterTitle({
  children,
  centered = false,
}: {
  children:
    ReactNode;
  centered?: boolean;
}) {
  return (
    <>
      <h3
        className={`text-[9px] font-bold uppercase tracking-[0.14em] text-[#A62B47] min-[390px]:text-[10px] sm:text-[11px] ${centered ? "text-center" : ""}`}
      >
        {children}
      </h3>

      <span
        className={`mt-2 block h-[2px] w-8 bg-[#DF5E76] ${centered ? "mx-auto" : ""}`}
      />
    </>
  );
}

/* =========================================================
   SOCIAL
========================================================= */

function SocialLink({
  href,
  label,
  children,
}: {
  href:
    string;

  label:
    string;

  children:
    ReactNode;
}) {
  return (
    <a
      href={
        href
      }
      aria-label={
        label
      }
      target="_blank"
      rel="noopener noreferrer"
      className="grid h-9 w-9 place-items-center rounded-full bg-[#FBE5E5] text-[12px] font-bold text-[#B52C4A] transition hover:bg-[#B52C4A] hover:text-white"
    >
      {children}
    </a>
  );
}

/* =========================================================
   MOBILE CONTACT

   Mobile me compact rakha hai
   taaki right column screen se bahar na nikle.
========================================================= */

function ContactDetails({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 items-baseline gap-x-1">
      <strong className="w-12 shrink-0 whitespace-nowrap">{label}</strong>
      <div className="min-w-0 flex-1 break-words">{children}</div>
    </div>
  );
}

function MobileContactItem({
  icon,
  children,
}: {
  icon:
    ReactNode;

  children:
    ReactNode;
}) {
  return (
    <div
      className="flex w-full min-w-0 gap-2"
    >
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FCE3E4] text-[#C23B57]"
      >
        {icon}
      </span>

      <div
        className="min-w-0 flex-1 break-words text-[11px] leading-[1.6] text-[#4D4143] min-[480px]:text-[10px]"
      >
        {children}
      </div>
    </div>
  );
}

/* =========================================================
   DESKTOP CONTACT
========================================================= */

function ContactItem({
  icon,
  children,
}: {
  icon:
    ReactNode;

  children:
    ReactNode;
}) {
  return (
    <div
      className="flex w-full min-w-0 gap-3"
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FCE3E4] text-[#C23B57]"
      >
        {icon}
      </span>

      <div
        className="min-w-0 flex-1 break-words text-[10px] leading-5 text-[#4D4143]"
      >
        {children}
      </div>
    </div>
  );
}

/* =========================================================
   BENEFIT
========================================================= */

function Benefit({
  icon,
  title,
  subtitle,
}: {
  icon:
    ReactNode;

  title:
    string;

  subtitle:
    string;
}) {
  return (
    <div
      className="flex items-center justify-center gap-3 md:border-r md:border-[#ECCED2] md:last:border-r-0"
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBE0E1] text-[#C33A56]"
      >
        {icon}
      </span>

      <div>
        <p
          className="text-[10px] font-semibold sm:text-[11px]"
        >
          {title}
        </p>

        <p
          className="mt-0.5 text-[8px] text-black/50 sm:text-[9px]"
        >
          {subtitle}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   BOTTOM LINK
========================================================= */

function BottomLink({
  href,
  children,
}: {
  href:
    string;

  children:
    ReactNode;
}) {
  return (
    <Link
      href={
        href
      }
      className="text-[8px] text-white/95 hover:underline sm:text-[9px]"
    >
      {children}
    </Link>
  );
}

/* =========================================================
   ICONS
========================================================= */

function MailIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2"
      />

      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />

      <circle
        cx="12"
        cy="10"
        r="2.5"
      />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.7 2.6a2 2 0 0 1-.5 2.1L8 9.7a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.8.3 1.7.6 2.6.7a2 2 0 0 1 2 2.3Z" />
    </svg>
  );
}

function TruckIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 5h11v11H3Z" />

      <path d="M14 9h4l3 3v4h-7Z" />

      <circle
        cx="7"
        cy="18"
        r="2"
      />

      <circle
        cx="18"
        cy="18"
        r="2"
      />
    </svg>
  );
}

function PackageIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12 2 9 5-9 5-9-5 9-5Z" />

      <path d="m3 7 9 5 9-5" />

      <path d="M3 7v10l9 5 9-5V7" />

      <path d="M12 12v10" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6v5h-5" />

      <path d="M4 18v-5h5" />

      <path d="M6 9a7 7 0 0 1 12-3l2 5" />

      <path d="M18 15a7 7 0 0 1-12 3l-2-5" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />

      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
