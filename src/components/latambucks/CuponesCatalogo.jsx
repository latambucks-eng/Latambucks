import React, { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/LanguageContext";

const LABELS = {
  es: {
    badge: "Beneficios y Descuentos",
    title: "Cupones de descuento en tiendas oficiales",
    subtitle: "Usá estos códigos gratis en tus compras online y ahorrá en marcas globales.",
    searchPlaceholder: "Buscar tienda o descuento (ej. AliExpress, Temu, Shein...)",
    countryAll: "Todos los países",
    copyCode: "Copiar código",
    copied: "¡Código copiado!",
    goStore: "Ir a la tienda →",
    noCodeNeeded: "Descuento directo sin código",
    loading: "Cargando cupones vigentes...",
    pendingTitle: "Catálogo de cupones en activación",
    pendingDesc:
      "Estamos sincronizando miles de cupones oficiales para tu región. En breve aparecerán aquí listos para usar.",
    emptySearch: "No encontramos cupones con esa búsqueda. Probá con otra tienda.",
  },
  en: {
    badge: "Deals & Discounts",
    title: "Official Store Discount Coupons",
    subtitle: "Use these free promo codes on your online purchases and save on top brands.",
    searchPlaceholder: "Search store or deal (e.g. AliExpress, Temu, Shein...)",
    countryAll: "All countries",
    copyCode: "Copy code",
    copied: "Copied!",
    goStore: "Go to store →",
    noCodeNeeded: "Direct discount (no code needed)",
    loading: "Loading active coupons...",
    pendingTitle: "Coupon catalog activating soon",
    pendingDesc:
      "We are syncing thousands of official coupons for your region. They will appear right here shortly.",
    emptySearch: "No coupons matched your search. Try another store.",
  },
  pt: {
    badge: "Benefícios e Descontos",
    title: "Cupons de desconto em lojas oficiais",
    subtitle: "Use estes códigos grátis nas suas compras online e economize em grandes marcas.",
    searchPlaceholder: "Buscar loja ou desconto (ex. AliExpress, Temu, Shein...)",
    countryAll: "Todos os países",
    copyCode: "Copiar código",
    copied: "Código copiado!",
    goStore: "Ir para a loja →",
    noCodeNeeded: "Desconto direto sem código",
    loading: "Carregando cupons ativos...",
    pendingTitle: "Catálogo de cupons em ativação",
    pendingDesc:
      "Estamos sincronizando milhares de cupons oficiais para a sua região. Em breve aparecerão aqui.",
    emptySearch: "Nenhum cupom encontrado. Tente outra loja.",
  },
};

export default function CuponesCatalogo({ countryCode = "" }) {
  const { lang } = useI18n();
  const t = LABELS[lang] || LABELS.es;
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCountry, setSelectedCountry] = useState(countryCode || "");
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    if (countryCode && !selectedCountry) {
      setSelectedCountry(countryCode);
    }
  }, [countryCode]);

  useEffect(() => {
    let active = true;
    async function loadCoupons() {
      setLoading(true);
      try {
              const baseUrl =
       import.meta.env.VITE_SUPABASE_URL || "https://ednvcqdyeakdsssrpgdg.supabase.co";
     const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
     const params = new URLSearchParams({ limit: "60" });
     if (selectedCountry) params.set("country", selectedCountry);

     const headers = anonKey
       ? { apikey: anonKey, Authorization: `Bearer ${anonKey}` }
       : {};

     const res = await fetch(`${baseUrl}/functions/v1/takeads-coupons?${params.toString()}`, {
       headers,
     });

        const data = await res.json();
        if (active) {
          setCoupons(Array.isArray(data?.coupons) ? data.coupons : []);
        }
      } catch {
        if (active) setCoupons([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCoupons();
    return () => {
      active = false;
    };
  }, [selectedCountry]);

  const visibleCoupons = coupons.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return `${c.merchantName} ${c.title} ${c.description} ${c.code}`.toLowerCase().includes(q);
  });

  const handleCopy = async (id, code) => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {}
  };

  return (
    <section className="w-full max-w-5xl mx-auto px-4 py-6">
      <div className="rounded-2xl border border-amber-500/20 bg-zinc-900/90 p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 mb-2">
              🎁 {t.badge}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-white">{t.title}</h2>
            <p className="text-sm text-zinc-400 mt-1">{t.subtitle}</p>
          </div>

          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="bg-zinc-950 border border-zinc-700 text-zinc-200 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500"
          >
            <option value="">🌎 {t.countryAll}</option>
            <option value="AR">🇦🇷 Argentina</option>
            <option value="MX">🇲🇽 México</option>
            <option value="CO">🇨🇴 Colombia</option>
            <option value="PE">🇵🇪 Perú</option>
            <option value="US">🇺🇸 Estados Unidos</option>
            <option value="ES">🇪🇸 España</option>
            <option value="BR">🇧🇷 Brasil</option>
          </select>
        </div>

        <div className="mb-5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-500 text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500"
          />
        </div>

        {loading ? (
          <div className="text-center py-12 text-zinc-400 text-sm">{t.loading}</div>
        ) : visibleCoupons.length === 0 ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-6 text-center">
            <p className="text-base font-semibold text-white mb-1">
              {coupons.length === 0 ? t.pendingTitle : t.emptySearch}
            </p>
            {coupons.length === 0 && (
              <p className="text-xs text-zinc-400 max-w-md mx-auto">{t.pendingDesc}</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {visibleCoupons.map((coupon) => {
              const displayBrand =
                coupon.merchantName && coupon.merchantName !== "Tienda Oficial"
                  ? coupon.merchantName
                  : (coupon.title?.split(/[\s:-]+/)[0] || "Tienda Oficial");

              return (
                <div
                  key={coupon.id}
                  className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950/80 p-4 hover:border-amber-500/40 transition"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-2.5">
                      <StoreLogo logo={coupon.merchantLogo} name={displayBrand} />
                      <div>
                        <span className="text-xs font-semibold text-amber-400">
                          {displayBrand}
                        </span>
                        <h3 className="text-sm font-bold text-white leading-snug line-clamp-2">
                          {coupon.title}
                        </h3>
                      </div>
                    </div>

                    {coupon.description && (
                      <p className="text-xs text-zinc-400 line-clamp-2 mb-3">
                        {coupon.description.replace(/Excluded countries:[\s\S]*/i, "").trim()}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-800/80">
                    {coupon.code ? (
                      <button
                        type="button"
                        onClick={() => handleCopy(coupon.id, coupon.code)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-dashed border-amber-500/60 text-amber-300 text-xs font-mono font-semibold hover:bg-amber-500/10 transition"
                      >
                        {copiedId === coupon.id ? t.copied : `${coupon.code} · ${t.copyCode}`}
                      </button>
                    ) : (
                      <span className="text-xs text-zinc-500">{t.noCodeNeeded}</span>
                    )}

                    {coupon.trackingLink && (
                      <a
                        href={coupon.trackingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs transition shrink-0"
                      >
                        {t.goStore}
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function StoreLogo({ logo, name }) {
  const getCleanDomain = (brand) => {
    const clean = (brand || "")
      .toLowerCase()
      .replace(/\s+(ww|latam|br|ar|mx|us|es|cps|cpa|many geos)$/i, "")
      .replace(/[^a-z0-9]/g, "");
    return clean && clean !== "tiendaoficial" ? `${clean}.com` : "";
  };

  const domain = getCleanDomain(name);
  const gstaticLogo = domain
    ? `https://gstatic.com{domain}&size=128`
    : "";
  const ddgLogo = domain ? `https://duckduckgo.com{domain}.ico` : "";

  const [imgSrc, setImgSrc] = useState(() => {
    const isGenericOrBroken =
      !logo ||
      logo.includes("aliitems.com") ||
      logo.includes("://google.com") ||
      !logo.startsWith("http");

    if (isGenericOrBroken) {
      return gstaticLogo || ddgLogo;
    }
    return logo;
  });

  if (!imgSrc) {
    return (
      <div className="w-10 h-10 shrink-0 rounded-lg bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center text-sm">
        {(name || "TI").slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={imgSrc}
      alt={name}
      className="w-10 h-10 shrink-0 rounded-lg object-contain bg-white p-1"
      loading="lazy"
      onError={() => {
        if (gstaticLogo && imgSrc !== gstaticLogo) {
          setImgSrc(gstaticLogo);
        } else if (ddgLogo && imgSrc !== ddgLogo) {
          setImgSrc(ddgLogo);
        } else {
          setImgSrc("");
        }
      }}
    />
  );
}
