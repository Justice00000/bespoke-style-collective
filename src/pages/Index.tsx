import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShoppingCart, Eye } from "lucide-react";
import Layout from "@/components/layout/Layout";
import HeroSlideshow from "@/components/HeroSlideshow";
import ScrollReveal from "@/components/animations/ScrollReveal";
import ProductImageHover from "@/components/ProductImageHover";

import { supabase } from "@/integrations/supabase/client";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  currency: string;
  image_url: string | null;
  in_stock: boolean;
  product_images: { id: string; image_url: string }[];
}

interface Category {
  id: string;
  name: string;
}

interface SectionImage {
  id: string;
  image_url: string;
  alt_text: string | null;
  section_id: string;
}

const PERKS = [
  { title: "Free Consultation", desc: "Free on all custom orders" },
  { title: "Easy Returns", desc: "7-day return window" },
  { title: "Online Support", desc: "WhatsApp us anytime" },
  { title: "Deals & Promotions", desc: "Seasonal offers & savings" },
];

const Index = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [sectionImages, setSectionImages] = useState<Record<string, SectionImage[]>>({});
  const [editorialImages, setEditorialImages] = useState<string[]>([]);
  const [bannerImage, setBannerImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchAll = async () => {
      const [productsRes, categoriesRes, sectionsRes, sectionImgsRes] = await Promise.all([
        supabase.from("products").select("id, name, category, price, currency, image_url, in_stock, product_images (id, image_url)").eq("is_trending", true).order("created_at", { ascending: false }).limit(4),
        supabase.from("categories").select("id, name").order("display_order"),
        supabase.from("site_sections").select("id, section_key"),
        supabase.from("section_images").select("id, image_url, alt_text, section_id").order("display_order"),
      ]);

      if (!productsRes.error && productsRes.data) setProducts(productsRes.data);

      if (!categoriesRes.error && categoriesRes.data) setCategories(categoriesRes.data);

      // Group section images by section_key
      if (!sectionsRes.error && sectionsRes.data && !sectionImgsRes.error && sectionImgsRes.data) {
        const keyMap: Record<string, string> = {};
        sectionsRes.data.forEach((s: any) => { keyMap[s.id] = s.section_key; });
        const grouped: Record<string, SectionImage[]> = {};
        sectionImgsRes.data.forEach((img: any) => {
          const key = keyMap[img.section_id];
          if (key) {
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(img);
          }
        });
        setSectionImages(grouped);

        // Set editorial images
        const editorial = grouped["editorial_grid"] || [];
        setEditorialImages(editorial.map((img) => img.image_url));

        // Set banner
        const banner = grouped["banner"] || [];
        if (banner.length > 0) setBannerImage(banner[0].image_url);
      }

      setIsLoading(false);
    };
    fetchAll();
  }, []);

  const formatPrice = (price: number, currency: string) => {
    const symbol = currency === "RWF" ? "RWF " : "₦";
    return `${symbol}${price.toLocaleString()}`;
  };

  return (
    <Layout>
      {/* ── HERO ── */}
      <section className="relative h-[88vh] md:h-screen bg-secondary overflow-hidden">
        <HeroSlideshow />
      </section>

      {/* ── PERKS STRIP — Pebona service columns ── */}
      <section className="bg-background border-b border-border">
        <div className="container px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border">
            {PERKS.map((perk) => (
              <div key={perk.title} className="bg-background text-center py-8 md:py-10 px-4">
                <h3 className="text-sm md:text-base font-heading font-bold text-foreground mb-1">
                  {perk.title}
                </h3>
                <p className="text-xs md:text-sm text-muted-foreground">{perk.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROMO TILES — Pebona category banners ── */}
      <section className="py-14 md:py-20 bg-background">
        <div className="container px-4">
          {(() => {
            const catImages = (sectionImages["category_tiles"] || []).slice(0, 3);
            return catImages.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {catImages.map((img, i) => (
                  <ScrollReveal key={img.id} animation="fade-up" delay={i * 100}>
                    <Link to="/shop" className="group relative block overflow-hidden bg-secondary aspect-[4/5]">
                      <img
                        src={img.image_url}
                        alt={img.alt_text || "Collection"}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-foreground/40 via-transparent to-transparent transition-opacity duration-500" />
                      {/* Pebona-style top-left label */}
                      <div className="absolute top-7 left-7 right-7">
                        <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-background/90 mb-1.5">
                          Collection
                        </p>
                        <h3 className="text-xl md:text-2xl font-heading font-bold text-background leading-tight">
                          {img.alt_text || "Shop Now"}
                        </h3>
                      </div>
                    </Link>
                  </ScrollReveal>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <p className="text-sm">New categories coming soon.</p>
              </div>
            );
          })()}
        </div>
      </section>

      {/* ── TRENDING STOCK — Pebona product cards ── */}
      <section className="py-14 md:py-20 bg-secondary border-t border-border">
        <div className="container px-4">
          <ScrollReveal animation="fade-up" className="text-center mb-10 md:mb-14">
            <h2 className="text-2xl md:text-4xl font-heading font-semibold text-foreground">New Trending Products</h2>
            <p className="text-muted-foreground mt-3 text-sm max-w-md mx-auto">
              Discover the most popular pieces everyone is wearing right now.
            </p>
          </ScrollReveal>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="aspect-[3/4] bg-muted animate-pulse rounded" />
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">
              {products.map((product, i) => (
                <ScrollReveal key={product.id} animation="fade-up" delay={i * 80}>
                  <Link
                    to={`/shop/${product.id}`}
                    className="group block"
                    onMouseEnter={() => setHoveredProduct(product.id)}
                    onMouseLeave={() => setHoveredProduct(null)}
                  >
                    <div className="relative overflow-hidden aspect-[3/4] bg-muted mb-3">
                      <ProductImageHover
                        mainImage={product.image_url}
                        additionalImages={product.product_images}
                        alt={product.name}
                      />
                      {/* New badge */}
                      <div className="absolute top-3 left-3 z-10">
                        <span className="bg-accent text-accent-foreground text-[9px] font-bold tracking-widest px-2 py-1 uppercase">New</span>
                      </div>
                      {/* Pebona-style hover action icons */}
                      <div
                        className="absolute bottom-0 left-0 right-0 bg-background/95 backdrop-blur transition-transform duration-300 ease-out z-10"
                        style={{ transform: hoveredProduct === product.id ? "translateY(0)" : "translateY(100%)" }}
                      >
                        <div className="flex items-center justify-center gap-3 py-3">
                          <span className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors duration-300">
                            <ShoppingCart size={14} />
                          </span>
                          <span className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors duration-300">
                            <Eye size={14} />
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-[9px] tracking-widest uppercase text-muted-foreground mb-0.5">{product.category}</p>
                      <h3 className="text-sm font-semibold text-foreground font-heading leading-tight mb-1 truncate">{product.name}</h3>
                      <p className="text-sm font-bold text-foreground">{formatPrice(product.price, product.currency)}</p>
                    </div>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <p className="text-sm">New arrivals coming soon.</p>
            </div>
          )}

        </div>
      </section>

      {/* ── FULL-WIDTH EDITORIAL BANNER ── */}
      <section className="relative overflow-hidden bg-secondary">
        {/* Optional uploaded banner image */}
        {bannerImage && (
          <img src={bannerImage} alt="Premium Collection" className="absolute inset-0 w-full h-full object-cover opacity-30" />
        )}
        {/* Decorative giant monogram watermark */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center select-none overflow-hidden">
          <span className="font-heading font-extrabold text-foreground/[0.04] text-[42vw] md:text-[30vw] leading-none tracking-tighter">
            TT
          </span>
        </div>
        {/* Subtle gold corner accents */}
        <div className="pointer-events-none absolute top-8 left-8 md:top-12 md:left-16 w-12 h-12 border-t border-l border-gold/40" />
        <div className="pointer-events-none absolute top-8 right-8 md:top-12 md:right-16 w-12 h-12 border-t border-r border-gold/40" />
        <div className="pointer-events-none absolute bottom-8 left-8 md:bottom-12 md:left-16 w-12 h-12 border-b border-l border-gold/40" />
        <div className="pointer-events-none absolute bottom-8 right-8 md:bottom-12 md:right-16 w-12 h-12 border-b border-r border-gold/40" />

        <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 py-24 md:py-36 max-w-3xl mx-auto">
          <ScrollReveal animation="fade-up">
            {/* Eyebrow with flanking rules */}
            <div className="flex items-center justify-center gap-4 mb-6">
              <span className="hidden sm:block h-px w-12 bg-gold/50" />
              <p className="text-gold text-[10px] md:text-xs tracking-[0.5em] uppercase font-medium">Bespoke Tailoring</p>
              <span className="hidden sm:block h-px w-12 bg-gold/50" />
            </div>

            {/* Pull-quote headline */}
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-heading font-semibold text-foreground leading-[1.1] mb-6">
              Crafted to Your
              <br />
              <span className="italic font-light text-foreground/80">Exact Measurements</span>
            </h2>

            {/* Supporting copy */}
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed max-w-xl mx-auto mb-10">
              Every garment begins with your measurements and ends with a fit that is unmistakably yours — cut, sewn, and finished by hand in Kigali.
            </p>

            {/* CTA */}
            <Link
              to="/order"
              className="inline-flex items-center gap-2 bg-gold text-foreground text-[11px] font-bold tracking-[0.3em] uppercase px-10 py-3.5 hover:bg-gold/90 transition-colors duration-300"
            >
              Order Now
              <ArrowRight size={13} />
            </Link>
          </ScrollReveal>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container px-4">
          <ScrollReveal animation="fade-up" className="text-center mb-12">
            <p className="text-[10px] tracking-[0.4em] uppercase text-muted-foreground mb-3">Process</p>
            <h2 className="text-2xl md:text-4xl font-heading font-semibold text-foreground">How It Works</h2>
          </ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-14">
            {[
              { step: "01", title: "Choose Your Style", desc: "Browse our curated collection or bring your own design vision to life." },
              { step: "02", title: "Take Measurements", desc: "Visit us in Kigali or submit your measurements online for a perfect fit." },
              { step: "03", title: "Receive Your Order", desc: "Your garment is handcrafted with precision and delivered ready to wear." },
            ].map((item, i) => (
              <ScrollReveal key={item.step} animation="fade-up" delay={i * 150}>
                <div className="text-center">
                  <p className="text-7xl md:text-8xl font-heading font-extrabold text-foreground/10 mb-0 select-none leading-none">{item.step}</p>
                  <h3 className="text-xs md:text-sm font-heading font-bold tracking-[0.3em] uppercase text-foreground mt-2 mb-4">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── EDITORIAL GALLERY STRIP ── */}
      {editorialImages.length > 0 && (
        <section className="bg-background">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0">
            {editorialImages.slice(0, 4).map((img, i) => (
              <Link key={i} to="/shop" className="block overflow-hidden group relative">
                <div className="aspect-[3/4] overflow-hidden">
                  <img src={img} alt={`Collection ${i + 1}`} className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                  <div className="absolute inset-0 bg-background/0 group-hover:bg-background/20 transition-all duration-500" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

    </Layout>
  );
};

export default Index;
