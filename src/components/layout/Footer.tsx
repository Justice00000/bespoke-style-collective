import { Link } from "react-router-dom";
import { Phone, MapPin } from "lucide-react";
import logo from "@/assets/logo.png";
import { useLanguage } from "@/contexts/LanguageContext";

const Footer = () => {
  const { t } = useLanguage();

  const quickLinks = [
    { key: "home", path: "/" },
    { key: "about", path: "/about" },
    { key: "services", path: "/services" },
    { key: "shop", path: "/shop" },
    { key: "testimonials", path: "/testimonials" },
    { key: "contact", path: "/contact" },
  ];

  const servicesList = [
    "Custom Tailoring",
    "Ready-Made Collection",
    "Grooms-wear",
    "Corporate Orders",
    "Fabric Consultation",
  ];

  return (
    <footer className="bg-secondary text-foreground">
      {/* Top section */}
      <div className="container mx-auto py-16 px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 text-center md:text-left">
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start">
            <img src={logo} alt="Twentiies" className="h-32 md:h-40 w-auto" />
          </div>

          {/* Quick Links */}
          <div className="space-y-5">
            <h4 className="text-xs font-bold tracking-[0.25em] uppercase text-foreground">
              Navigation
            </h4>
            <nav className="flex flex-col items-center md:items-start gap-2.5">
              {quickLinks.map((link) => (
                <Link
                  key={link.key}
                  to={link.path}
                  className="text-xs text-muted-foreground hover:text-gold transition-colors tracking-wide"
                >
                  {t(link.key)}
                </Link>
              ))}
            </nav>
          </div>

          {/* Services */}
          <div className="space-y-5">
            <h4 className="text-xs font-bold tracking-[0.25em] uppercase text-foreground">
              {t("services")}
            </h4>
            <div className="flex flex-col items-center md:items-start gap-2.5">
              {servicesList.map((service) => (
                <span key={service} className="text-xs text-muted-foreground tracking-wide">
                  {service}
                </span>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-5">
            <h4 className="text-xs font-bold tracking-[0.25em] uppercase text-foreground">
              {t("contactUs")}
            </h4>
            <div className="flex flex-col items-center md:items-start gap-3">
              <a
                href="tel:+250792417246"
                className="flex items-center gap-2 text-xs text-muted-foreground hover:text-gold transition-colors"
              >
                <Phone size={14} />
                +250 792 417 246
              </a>
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin size={14} />
                Kigali, Rwanda
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border">
        <div className="container mx-auto px-4 py-5 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="text-[10px] text-muted-foreground tracking-widest uppercase">
            © {new Date().getFullYear()} Twentiies Tailored. All Rights Reserved.
          </p>
          <Link
            to="/refund-policy"
            className="text-[10px] text-muted-foreground hover:text-accent transition-colors tracking-widest uppercase"
          >
            Returns & Refund Policy
          </Link>
          <p className="text-[10px] text-muted-foreground/60 tracking-wider uppercase">
            Kigali, Rwanda
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
