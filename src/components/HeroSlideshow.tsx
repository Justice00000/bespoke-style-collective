import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const VIDEO_EXTENSIONS = [".mp4", ".webm", ".mov", ".avi", ".mkv"];

const isVideo = (url: string) => {
  const lower = url.toLowerCase();
  return VIDEO_EXTENSIONS.some((ext) => lower.endsWith(ext));
};

interface Slide {
  image: string;
  tagline: string;
}

const HeroSlideshow = () => {
  const [current, setCurrent] = useState(0);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const fetchImages = async () => {
      const { data: sections } = await supabase.from("site_sections").select("id").eq("section_key", "hero_slider").single();
      if (!sections) return;
      const { data, error } = await supabase
        .from("section_images")
        .select("id, image_url, alt_text, display_order")
        .eq("section_id", sections.id)
        .order("display_order", { ascending: true })
        .limit(5);

      if (!error && data && data.length > 0) {
        setSlides(
          data.map((img: any) => ({
            image: img.image_url,
            tagline: img.alt_text || "",
          }))
        );
      }
    };
    fetchImages();
  }, []);

  const goTo = useCallback(
    (index: number) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      setCurrent((index + slides.length) % slides.length);
      setTimeout(() => setIsTransitioning(false), 600);
    },
    [isTransitioning, slides.length]
  );

  const next = useCallback(() => goTo(current + 1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);

  useEffect(() => {
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-secondary">
      {/* Slides */}
      {slides.map((slide, i) => (
        <div
          key={slide.image}
          className="absolute inset-0 transition-opacity duration-700 ease-in-out"
          style={{ opacity: i === current ? 1 : 0 }}
        >
          {isVideo(slide.image) ? (
            <video
              src={slide.image}
              className="w-full h-full object-cover"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
            />
          ) : (
            <img
              src={slide.image}
              alt={`Slide ${i + 1}`}
              className="w-full h-full object-cover"
            />
          )}
          {!isVideo(slide.image) && (
            <div className="absolute inset-0 bg-gradient-to-r from-background/70 via-background/25 to-transparent" />
          )}
        </div>
      ))}

      {/* Pebona-style content block — left aligned, frosted panel for readability */}
      <div className="absolute inset-0 z-10 flex items-center pointer-events-none">
        <div className="container w-full px-6 md:px-16">
          <div
            key={current}
            className="max-w-xl pointer-events-auto bg-background/80 backdrop-blur-md px-6 py-8 md:px-10 md:py-12 border-l-2 border-accent shadow-[0_8px_40px_-12px_hsl(var(--foreground)/0.25)]"
          >
            <div
              className="flex items-center gap-3 mb-5"
              style={{ animation: "fadeSlideUp 0.5s ease-out both" }}
            >
              <span className="bg-accent text-accent-foreground text-[10px] font-bold tracking-[0.2em] uppercase px-3 py-1.5">
                New Season
              </span>
              <span className="text-[10px] md:text-[11px] tracking-[0.25em] uppercase text-foreground/70">
                Handcrafted in Kigali
              </span>
            </div>
            <h1
              className="text-3xl md:text-5xl lg:text-6xl font-heading font-bold text-foreground leading-[1.05] mb-5"
              style={{ animation: "fadeSlideUp 0.6s ease-out 0.1s both" }}
            >
              {slides[current]?.tagline || "Twentiies Tailored"}
            </h1>
            <p
              className="text-sm md:text-base text-muted-foreground leading-relaxed max-w-md mb-8"
              style={{ animation: "fadeSlideUp 0.6s ease-out 0.2s both" }}
            >
              Bespoke tailoring and ready-made pieces — cut, sewn and finished by hand for the modern man.
            </p>
            <Link
              to="/shop"
              className="inline-block bg-foreground text-background text-[11px] font-bold tracking-[0.3em] uppercase px-10 py-4 rounded-full hover:bg-accent hover:text-accent-foreground transition-colors duration-300"
              style={{ animation: "fadeSlideUp 0.6s ease-out 0.3s both" }}
            >
              Shop Now
            </Link>
          </div>
        </div>
      </div>

      {/* Prev/Next Arrows + Dots — only when multiple slides */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center text-foreground hover:text-gold transition-colors"
            aria-label="Previous slide"
          >
            <ChevronLeft size={32} strokeWidth={1.5} />
          </button>
          <button
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center text-foreground hover:text-gold transition-colors"
            aria-label="Next slide"
          >
            <ChevronRight size={32} strokeWidth={1.5} />
          </button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === current ? "bg-accent w-6" : "bg-foreground/30 w-2 hover:bg-foreground/50"
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default HeroSlideshow;
