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
     const params = new URLSearchParams({ limit: "250" });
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
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visibleCoupons.map((coupon) => {
                                                      const displayBrand = (
                coupon.merchantName && coupon.merchantName !== "Tienda Oficial"
                  ? coupon.merchantName
                  : (coupon.title?.split(/[\s:-]+/).at(0) || "Tienda Oficial")
              )
                .replace(/\s*\[[^\]]+\]\s*/g, "")
                .replace(/\s+(links and tracking promo codes|promo codes|coupons|deals|ww|latam|br|ar|mx|us|es|ae|sa|cps|cpa|many geos)\b.*/i, "")
                .trim();

              return (
                <div
                  key={coupon.id}
                  className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-950/85 p-5 sm:p-6 hover:border-amber-500/40 transition shadow-md"
                >
                  <div>
                    <div className="mb-3.5">
                      <StoreLogo logo={coupon.merchantLogo} name={displayBrand} />
                    </div>

                    <h3 className="text-base font-bold text-white leading-snug line-clamp-2 mb-2">
                      {coupon.title}
                    </h3>

                    {coupon.description && (
                      <p className="text-xs sm:text-sm text-zinc-400 line-clamp-2 mb-4">
                        {coupon.description
                          .replace(/Excluded countries:[\s\S]*/i, "")
                          .replace(/\b([A-Z]{2},\s*){2,}[A-Z]{2}\b[\s\S]*/g, "")
                          .trim()}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-zinc-800/80">
                    {coupon.code ? (
                      <button
                        type="button"
                        onClick={() => handleCopy(coupon.id, coupon.code)}
                        className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-dashed border-amber-500/60 text-amber-300 text-xs sm:text-sm font-mono font-semibold hover:bg-amber-500/10 transition"
                      >
                        {copiedId === coupon.id ? t.copied : `${coupon.code} · ${t.copyCode}`}
                      </button>
                    ) : (
                      <span className="text-xs sm:text-sm text-zinc-500">{t.noCodeNeeded}</span>
                    )}

                    {coupon.trackingLink && (
                      <a
                        href={coupon.trackingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs sm:text-sm transition shrink-0"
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
  const [step, setStep] = useState(0);

  const cleanLabel = (name || "Tienda Oficial")
    .replace(/\s*\[[^\]]+\]\s*/g, "")
    .replace(/\s+(links and tracking promo codes|promo codes|coupons|deals|ww|latam|br|ar|mx|us|es|ae|sa|cps|cpa|many geos)\b.*/i, "")
    .trim();

  const rawLower = cleanLabel.toLowerCase();
  const hasTld = /^[a-z0-9-]+\.(com|net|org|io|co|host|shop|store|app|es|ar|mx|br)$/i.test(rawLower);
  const clean = rawLower.replace(/[^a-z0-9]/g, "");
  const domain = hasTld ? rawLower : clean && clean !== "tiendaoficial" ? `${clean}.com` : "";

  const isTinyXmlLogo = clean.includes("allegrak");

  const validOriginal =
    logo &&
    logo.startsWith("http") &&
    !isTinyXmlLogo &&
    !logo.includes("aliitems.com") &&
    !logo.includes("google.com") &&
    !logo.includes("gstatic.com")
      ? logo
      : "";

  const ddgHost = ["icons", "duckduckgo", "com"].join(".");
  const googleHost = ["www", "google", "com"].join(".");

  const ddgUrl = domain ? `https://${ddgHost}/ip3/${domain}.ico` : "";
  const googleUrl = domain ? `https://${googleHost}/s2/favicons?domain=${domain}&sz=128` : "";

  const sources = [
    ...(validOriginal ? [{ url: validOriginal, isWide: true }] : []),
    ...(ddgUrl ? [{ url: ddgUrl, isWide: false }] : []),
    ...(googleUrl ? [{ url: googleUrl, isWide: false }] : []),
  ];

  const current = sources[step] || null;

  return (
    <div className="w-full h-14 px-4 py-2 rounded-xl bg-white flex items-center justify-between gap-3 overflow-hidden shadow-sm">
      {current?.isWide ? (
        <img
          src={current.url}
          alt={cleanLabel}
          className="max-h-10 max-w-[180px] w-auto object-contain shrink-0"
          loading="lazy"
          onError={() => setStep((prev) => prev + 1)}
        />
      ) : (
        <div className="flex items-center gap-3 min-w-0">
          {current?.url ? (
            <img
              src={current.url}
              alt={cleanLabel}
              className="w-8 h-8 shrink-0 object-contain rounded-md"
              loading="lazy"
              onError={() => setStep((prev) => prev + 1)}
            />
          ) : (
            <span className="w-8 h-8 shrink-0 rounded-md bg-amber-500 text-zinc-950 font-black flex items-center justify-center text-sm">
              {cleanLabel.slice(0, 2).toUpperCase()}
            </span>
          )}
          <span className="text-zinc-950 font-black text-lg tracking-tight truncate">
            {cleanLabel}
          </span>
        </div>
      )}

      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-600 truncate max-w-[130px]">
        {cleanLabel}
      </span>
    </div>
  );
}
