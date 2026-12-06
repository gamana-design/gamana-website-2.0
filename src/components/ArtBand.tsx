import SmartImage from "@/components/SmartImage";
import Reveal from "./Reveal";

/**
 * Identity moment — the gradient brush letterforms (ga · ma · na).
 * Per spec §9 this band appears on the home page only, never as UI chrome.
 */
export default function ArtBand() {
  return (
    <section className="bg-strong py-16 text-fg-inverse sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <p className="label mb-10 text-center text-fg-inverse-muted">
            గమన · gamana — movement
          </p>
        </Reveal>
        <div className="grid grid-cols-3 items-end gap-3 sm:gap-6">
          {[
            { src: "/images/brand/letterform-ga.jpg", alt: "Brush letterform — ga" },
            { src: "/images/brand/letterform-ma.jpg", alt: "Brush letterform — ma" },
            { src: "/images/brand/letterform-na.jpg", alt: "Brush letterform — na" },
          ].map((img, i) => (
            <Reveal key={img.src} delay={i * 120}>
              <div className="overflow-hidden rounded-xl">
                <SmartImage
                  src={img.src}
                  alt={img.alt}
                  width={640}
                  height={800}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  sizes="(max-width: 640px) 33vw, 380px"
                />
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <p className="display mt-10 text-center text-2xl text-fg-inverse sm:text-4xl">
            Two lines. One mindset.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
