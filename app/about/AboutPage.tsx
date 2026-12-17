"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { LoaderCircle } from "lucide-react";
import Header from "@/src/components/Header/Header";
import styles from "../about-us/about.module.css";
import AboutUsAnimations from "../about-us/AboutUsAnimations";

const promises = [
  ["i.", "Comfort comes first", "If it is not comfortable, it is not finished."],
  ["ii.", "Quality you can rely on", "Care in the materials, the making and the details."],
  ["iii.", "Honest, simple choices", "No noise and no confusion. Just good essentials."],
  ["iv.", "Comfort for everyone", "Designed with every body and every day in mind."],
];

const values = [
  ["Comfort", "Feeling at ease should be the first thing you notice, and the last thing you need to think about."],
  ["Confidence", "Good essentials give you the freedom to get on with being yourself."],
  ["Care", "From the fabric we choose to the details we finish, every decision starts with how it feels."],
  ["Inclusivity", "Comfort belongs to everyone. Our collections are made for real bodies and real days."],
];

type AboutImageSetting = { url: string; publicId: string; x: number; y: number; zoom: number };
const AboutImagesContext = createContext<Record<string, AboutImageSetting | null>>({});
const ABOUT_API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

function AboutManagedImage({ src, fallbackSrc, alt, className, style, dataAboutVisionImage }: { src: string; fallbackSrc: string; alt: string; className: string; style?: React.CSSProperties; dataAboutVisionImage?: boolean }) {
  const [imageSrc, setImageSrc] = useState(src);
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");
  return <>
    <Image src={imageSrc} alt={alt} fill unoptimized sizes="(max-width: 700px) 100vw, 50vw" className={className} style={style} data-about-vision-image={dataAboutVisionImage || undefined} onLoad={() => setStatus("loaded")} onError={() => { if (imageSrc !== fallbackSrc) { setImageSrc(fallbackSrc); setStatus("loading"); } else setStatus("error"); }} />
    {status === "loading" && <span className={styles.imageLoadState} role="status"><LoaderCircle size={22} className={styles.imageLoader} />Loading photo</span>}
    {status === "error" && <span className={styles.imageLoadState} role="status">Photo unavailable</span>}
  </>;
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className={styles.eyebrow} data-about-eyebrow>{children}</p>;
}

function ProductImage({ src, alt, slot, className = "", dataAboutVisionImage = false }: { src: string; alt: string; slot: string; className?: string; dataAboutVisionImage?: boolean }) {
  const setting = useContext(AboutImagesContext)[slot];
  const position = slot === "hero" && !setting ? "50% 0%" : setting ? `${setting.x}% ${setting.y}%` : undefined;
  return <AboutManagedImage key={setting?.url || src} src={setting?.url || src} fallbackSrc={src} alt={alt} className={`${styles.productImage} ${className}`} style={position ? { objectPosition: position, scale: setting ? setting.zoom / 100 : undefined } : undefined} dataAboutVisionImage={dataAboutVisionImage} />;
}

function AboutPhoto({ slot, src, alt }: { slot: string; src: string; alt: string }) {
  const setting = useContext(AboutImagesContext)[slot];
  return <AboutManagedImage src={setting?.url || src} fallbackSrc={src} alt={alt} className="object-cover" style={setting ? { objectPosition: `${setting.x}% ${setting.y}%`, scale: setting.zoom / 100 } : undefined} />;
}

function SplitText({ text }: { text: string }) {
  return <>{text.split(/(\s+)/).map((word, index) => /^\s+$/.test(word) ? word : <span key={`${word}-${index}`} className="about-word-mask"><span data-anim-word>{word}</span></span>)}</>;
}

export default function AboutPage() {
  const [images, setImages] = useState<Record<string, AboutImageSetting | null>>({});
  useEffect(() => {
    let active = true;
    fetch(`${ABOUT_API_URL}/api/about-page`, { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (active && data?.images) setImages(data.images); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);
  return (
    <AboutImagesContext.Provider value={images}>
    <>
      <Header />
      <main className={styles.page}>
        <AboutUsAnimations />
        <section className={styles.hero} data-about-bg="#fff6f1" aria-labelledby="about-title">
          <div className={styles.wrap}>
            <div className={styles.heroCopy} data-about-hero-copy>
              <Eyebrow>About Hivra Soft</Eyebrow>
              <h1 id="about-title"><span data-hero-word>More</span> <span data-hero-word>Than</span> <span className={styles.heroSecondLine}><em><span data-hero-word>Just</span></em> <span data-hero-word>Innerwear</span></span></h1>
              <p className={styles.lede}>The things you wear closest to your skin shape how you feel from the first minute of the day. We make them to feel like you: soft, quiet and completely at ease.</p>
              <div className={styles.heroActions}>
                <Link className={`${styles.button} about-button`} href="#story">Read our story <span data-arrow aria-hidden="true">↓</span></Link>
                <span className={styles.note}>Comfort · Confidence · You.</span>
              </div>
            </div>
            <div className={styles.heroArt} data-about-hero-art><ProductImage slot="hero" src="/images/header-menu/women-1.jpeg" alt="Hivra Soft women's innerwear collection" /></div>
          </div>
          <div className={styles.marquee} data-about-marquee aria-hidden="true"><div data-about-marquee-track>{Array.from({ length: 2 }, (_, i) => <span key={i}>Made to Feel Like You <b>✳</b> Comfort Begins Closest to You <b>✳</b> Everyday Comfort, Everyday Confidence <b>✳</b> Designed for Comfort. Made for Confidence <b>✳</b> Comfort Is Personal. Quality Is Our Promise <b>✳</b></span>)}</div></div>
        </section>

        <section id="story" className={`${styles.section} ${styles.story}`} data-about-bg="#fffaf7">
          <div className={`${styles.wrap} ${styles.storyGrid}`}>
            <div className={styles.storyArt} data-about-image-reveal><ProductImage slot="story" src="/images/story/women-bg.jpg" alt="Hivra Soft lingerie collection in warm studio light" /><div className={styles.storyStamp}>HIVRA<br /><i>SOFT</i><small>Comfort begins closest to you</small></div></div>
            <div className={styles.storyCopy}>
              <Eyebrow>Our story</Eyebrow>
              <h2 data-about-split><SplitText text="The Story Behind" /> <em><SplitText text="Hivra Soft" /></em></h2>
              <p className={styles.lede}>Innerwear is the one thing everyone wears and almost no one talks about. We started from a simple question: why should the most personal part of your wardrobe be an afterthought?</p>
              <p>Hivra Soft is our answer. A brand for men and women that treats comfort as the starting point of the design, and quality as the quiet detail you feel long after you have forgotten you are wearing it.</p>
              <p className={styles.signature}>Comfort Begins Closest to You.</p>
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.philosophy}`} data-about-bg="#f4ddd4">
          <div className={styles.wrap}>
            <Eyebrow>Our philosophy</Eyebrow>
            <h2 className={styles.displayLine} data-about-philosophy><span data-philosophy-row><SplitText text="Feel Good" /></span><span data-philosophy-row><SplitText text="in Your Own" /></span><span data-philosophy-row><em><SplitText text="Skin." /></em></span></h2>
            <div className={styles.philosophyFoot}><div className={styles.philosophyArt} data-about-speed="-20" data-about-image-reveal><ProductImage slot="philosophy" src="/images/header-menu/women-2.jpeg" alt="Hivra Soft comfortable everyday bra" /></div><div><p className={styles.lede}>Feeling good starts with how you feel in what you wear. No pinching, no thinking about it, no adjusting. Just you, at ease.</p><p>That is why we design for the body as it really lives: sitting, walking, working, resting and everything in between. Comfort is personal. Quality is our promise.</p></div></div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.comfort}`} data-about-bg="#fffaf7">
          <div className={styles.wrap}>
            <div className={styles.centerHeading}><Eyebrow>Comfort first</Eyebrow><h2>Comfort Is Our <em>First Priority</em></h2></div>
            <div className={styles.comfortGrid} data-about-comfort-grid><div className={styles.comfortArt} data-about-comfort-art><div className={`${styles["comfort-layer"]} ${styles["is-active"]}`}><AboutPhoto slot="comfort1" src="/images/header-menu/men-2.jpeg" alt="Hivra Soft comfort and fit" /></div><div className={styles["comfort-layer"]}><AboutPhoto slot="comfort2" src="/images/header-menu/men-3.jpeg" alt="Hivra Soft everyday movement" /></div><div className={styles["comfort-layer"]}><AboutPhoto slot="comfort3" src="/images/header-menu/men-4.jpeg" alt="Hivra Soft comfort for everyday ease" /></div></div><div className={styles.steps} data-about-steps><article className={styles["step-active"]}><span>01 / SOFTNESS</span><h3>Gentle where it matters most</h3><p>Next to your skin, softness is not a luxury. It is the whole point. Every choice we make begins with how a piece feels against you.</p></article><article><span>02 / FIT</span><h3>Made to move with you</h3><p>A good fit disappears. It stays where it should, through a long day and a quiet evening, so you can stop noticing it.</p></article><article><span>03 / EASE</span><h3>Everyday comfort, everyday confidence</h3><p>When the basics feel right, everything else gets easier. That small, steady feeling of being comfortable is where confidence begins.</p></article></div></div>
          </div>
        </section>

        <section id="quality" className={`${styles.section} ${styles.quality}`} data-about-bg="#fde9e2">
          <div className={styles.wrap}>
            <div className={styles.qualityHead}><div><Eyebrow>Quality</Eyebrow><h2>Quality in <em>Every Detail</em></h2></div><p className={styles.lede}>Quality is rarely loud. It lives in the way a seam sits, the way a fabric settles and the way something still feels right after many days of wear. We pay attention to the details you only notice when they are missing.</p></div>
            <div className={styles.qualityGrid}><article className={styles.qualityFeature}><div className={styles.qualityPhoto} data-about-image-reveal><ProductImage slot="quality1" src="/images/header-menu/women-3.jpeg" alt="Hivra Soft women's collection detail" /></div><h3>Fabric you can feel</h3><p>Material chosen first by touch, then by everything else.</p></article><article className={styles.qualitySecond}><div className={styles.qualityPhoto} data-about-image-reveal><ProductImage slot="quality2" src="/images/header-menu/men-3.jpeg" alt="Hivra Soft men's innerwear collection" /></div><h3>Considered finishing</h3><p>Clean edges and quiet details.</p></article><article className={styles.qualityThird}><div className={styles.qualityPhoto} data-about-image-reveal><ProductImage slot="quality3" src="/images/header-menu/women-4.jpeg" alt="Hivra Soft everyday intimate wear" /></div><h3>Made with care</h3><p>Craft you can trust.</p></article></div>
            <p className={styles.tagline}>Designed for Comfort. Made for Confidence.</p>
          </div>
        </section>

        <section id="collections" className={`${styles.section} ${styles.collections}`} data-about-bg="#fffaf7">
          <div className={styles.wrap}><div className={styles.centerHeading}><Eyebrow>Collections</Eyebrow><h2>Made for <em>Every You</em></h2><p>Two collections, one standard. Whoever you are and however your day goes, there is something here made to feel like you.</p></div>
            <div className={styles.collectionGrid}><Link href="/women" className={`${styles.collectionCard} ${styles.womenCard}`} data-about-image-reveal><ProductImage slot="women" src="/images/header-menu/women-1.jpeg" alt="Shop Hivra Soft women's innerwear" /><span className={styles.collectionLabel}>FOR HER</span><span className={styles.collectionText}><span><strong>Women&apos;s</strong><small>Soft, supportive and effortless.</small></span><b>↗</b></span></Link><Link href="/men" className={`${styles.collectionCard} ${styles.menCard}`} data-about-image-reveal><ProductImage slot="men" src="/images/header-menu/men-1.jpeg" alt="Shop Hivra Soft men's innerwear" /><span className={styles.collectionLabel}>FOR HIM</span><span className={styles.collectionText}><span><strong>Men&apos;s</strong><small>Easy, reliable and made to last the day.</small></span><b>↗</b></span></Link></div>
          </div>
        </section>

        <section id="promise" className={`${styles.section} ${styles.promise}`} data-about-bg="#fffaf7">
          <div className={`${styles.wrap} ${styles.promiseGrid}`}><div><Eyebrow>The promise</Eyebrow><h2>The Hivra Soft <em>Promise</em></h2><p className={styles.lede}>Comfort is personal. Quality is our promise. Here is what you can expect every time.</p></div><ol>{promises.map(([number, title, description]) => <li key={number}><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div></li>)}</ol></div>
        </section>

        <section className={styles.vision} data-about-bg="#2e111c"><ProductImage slot="vision" dataAboutVisionImage src="/images/story/men-bg.jpg" alt="Hivra Soft men's collection lifestyle image" /><div className={styles.wrap}><Eyebrow>Our vision</Eyebrow><h2 data-about-split><SplitText text="Redefining" /> <em><SplitText text="Everyday" /></em> <SplitText text="Comfort" /></h2><p className={styles.lede}>We imagine a world where nobody has to choose between feeling good and feeling put together. Where the first layer you put on each morning quietly sets the tone for the day.</p></div></section>

        <section className={`${styles.section} ${styles.design}`} data-about-bg="#fffaf7"><div className={`${styles.wrap} ${styles.designGrid}`}><div><Eyebrow>Thoughtful design</Eyebrow><h2 data-about-split><SplitText text="Designed" /> <em><SplitText text="Around You" /></em></h2><p className={styles.lede}>We start with people, not trends. How you move, how you sit, how long your day really is. Then we shape each piece to fit that life.</p><div className={styles.chips}><span>Soft</span><span>Easy</span><span>Supportive</span><span>Everyday</span></div></div><div className={styles.designArt} data-about-speed="30" data-about-image-reveal><ProductImage slot="design" src="/images/header-menu/women-2.jpeg" alt="Soft Hivra Soft lingerie designed for everyday wear" /><span>Made for your<br /><em>every day.</em></span></div></div></section>

        <section className={`${styles.section} ${styles.details}`}><div className={styles.wrap}><div className={styles.qualityHead}><div><Eyebrow>The details</Eyebrow><h2>The Little <em>Things Matter</em></h2></div><p>You will not see them from across the room. You will feel them all day.</p></div><div className={styles.valueGrid}>{[["〰", "Soft touch", "How it feels on first wear and on the hundredth."], ["⊕", "Balanced fit", "Staying exactly where you want it to stay."], ["✳", "Clean finish", "Smooth edges, calm lines, nothing to catch your attention."], ["♡", "Everyday ease", "Made to be reached for without a second thought."]].map(([icon, title, description]) => <article key={title}><span>{icon}</span><h3>{title}</h3><p>{description}</p></article>)}</div></div></section>

        <section className={`${styles.section} ${styles.inclusive}`}><div className={styles.wrap}><div className={styles.centerHeading}><Eyebrow>Inclusive comfort</Eyebrow><h2 data-about-split><SplitText text="Confidence Has" /> <em><SplitText text="No Size" /></em></h2><p className={styles.lede}>Every body deserves to feel at ease. Comfort for everyone is not a slogan for us. It is how we think about every piece.</p></div><div className={styles.inclusiveArt} data-about-image-reveal><ProductImage slot="inclusive" src="/images/header-menu/women-4.jpeg" alt="Hivra Soft collection designed for everyday confidence" /><span>Comfort<br />for <em>everyone.</em></span></div></div></section>

        <section className={`${styles.section} ${styles.essentials}`}><div className={`${styles.wrap} ${styles.essentialsGrid}`}><div className={styles.essentialsArt} data-about-image-reveal><ProductImage slot="essentials" src="/images/header-menu/men-4.jpeg" alt="Hivra Soft men's everyday essentials" /><span>Everyday<br /><em>favourites.</em></span></div><div><Eyebrow>Essentials</Eyebrow><h2 data-about-split><SplitText text="Everyday Essentials," /> <em><SplitText text="Elevated" /></em></h2><p className={styles.lede}>The pieces you reach for every day deserve the most care. We keep them simple and make them excellent.</p><ul><li>Easy <span>to wear</span></li><li>Soft <span>to the touch</span></li><li>Sure <span>of its fit</span></li></ul></div></div></section>

        <section className={`${styles.section} ${styles.comparison}`}><div className={styles.wrap}><div className={styles.comparisonGrid}><div><Eyebrow>Comfort</Eyebrow><h2>Comfort <em>Without</em></h2><p>Soft enough to forget. Easy enough to live in.</p></div><div><Eyebrow>Compromise</Eyebrow><h2>Compromise.</h2><p>Never trading looks for feel, or quality for ease. You get both.</p></div></div><div className={styles.centerHeading}><p className={styles.tagline}>Designed for Comfort. Made for Confidence.</p><p>You should not have to give up one good thing to get another. That is the idea behind every piece we make.</p></div></div></section>

        <section className={`${styles.section} ${styles.trust}`}><div className={`${styles.wrap} ${styles.trustGrid}`}><div className={styles.trustArt} data-about-image-reveal><ProductImage slot="trust" src="/images/story/women-bg.jpg" alt="Hivra Soft women's comfort collection" /><span>Built on<br /><em>trust.</em></span></div><div><Eyebrow>Trust</Eyebrow><h2 data-about-split><SplitText text="A Brand" /> <em><SplitText text="Built on Trust" /></em></h2><p className={styles.lede}>Trust is earned in small moments. When something fits as you hoped, feels the way it should and is there for you again tomorrow.</p><div className={styles.pillars}><article><h3>Honest</h3><p>Clear about what we make and why.</p></article><article><h3>Dependable</h3><p>The same care in every piece.</p></article><article><h3>Respectful</h3><p>Comfort that considers every body.</p></article></div></div></div></section>

        <section className={`${styles.section} ${styles.family}`}><div className={styles.wrap}><div className={styles.centerHeading}><Eyebrow>Made for real life</Eyebrow><h2 data-about-split>Join the <em><SplitText text="Hivra Soft" /></em> Family</h2><p>First thing in the morning, last thing at night, and everything in between. We are here for all of it.</p></div><div className={styles.familyStrip} data-about-image-reveal><ProductImage slot="family" src="/images/header-menu/men-1.jpeg" alt="Hivra Soft men's everyday collection" /><span>Comfort, in good company.</span></div></div></section>

        <section id="values" className={`${styles.section} ${styles.values}`}><div className={styles.wrap}><div className={styles.centerHeading}><Eyebrow>What we believe</Eyebrow><h2>Our <em>Values</em></h2><p>The things we believe should be part of every piece, every day.</p></div><div className={styles.valueGrid}>{values.map(([title, description], i) => <article key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{description}</p></article>)}</div></div></section>

      </main>
    </>
    </AboutImagesContext.Provider>
  );
}
