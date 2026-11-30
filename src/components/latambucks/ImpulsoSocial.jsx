import React, { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n/LanguageContext";
import { useLatamBucks } from "@/lib/latambucksStore";
import RecargaSaldo from "@/components/latambucks/RecargaSaldo";
import { Sparkles, Music2, Send, Camera, Youtube, Share2, MessageSquare, Radio } from "lucide-react";

const SUPABASE_URL = "https://ednvcqdyeakdsssrpgdg.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_gF_BcQPjHQAykcpjjaNEfw_ZKZgJYyj";


function getStoredSession() {
  try {
    const raw =
      localStorage.getItem("lb_token") ||
      localStorage.getItem("sb-ednvcqdyeakdsssrpgdg-auth-token");
    if (!raw) return null;
    if (raw.startsWith("{")) {
      const parsed = JSON.parse(raw);
      return {
        accessToken: parsed.access_token || parsed?.currentSession?.access_token || "",
        userId: parsed.user?.id || parsed?.currentSession?.user?.id || "",
      };
    }
    const payload = JSON.parse(atob(raw.split(".")[1]));
    return { accessToken: raw, userId: payload.sub || "" };
  } catch {
    return null;
  }
}

const LABELS = {
  es: {
    badge: "Impulso Social · SMM",
    title: "Hacé crecer tus redes sociales al instante",
    subtitle:
      "Seguidores, vistas, likes y miembros con garantía sin caídas. Pagá con tus puntos ganados o recargando saldo.",
    availableBalance: "Tu saldo disponible",
    rechargeBtn: "+ Recargar saldo",
    selectNetwork: "1. Elegí la red social",
    allNetworks: "Todas",
    searchPlaceholder: "Buscar servicio (ej. vistas, seguidores, miembros, likes...)",
    selectCategory: "2. Categoría",
    selectService: "3. Servicio",
    linkLabel: "4. Enlace del perfil, video o publicación",
    linkPlaceholder: "https://tiktok.com...",
    quantityLabel: "5. Cantidad",
    minMax: "Mínimo: {min} · Máximo: {max}",
    ratePer1k: "{rate} pts / 1.000",
    guaranteeBadge: "Garantía Sin Caídas / Refill",
    summaryTitle: "Resumen del pedido",
    totalPoints: "Total a pagar",
    equivUsd: "Equivalente en USD",
    submitBtn: "Realizar Pedido Ahora",
    submittingBtn: "Procesando orden...",
    insufficientPoints:
      "No tenés puntos suficientes para este pedido. Recargá saldo o completá tareas.",
    orderSuccess: "¡Pedido enviado con éxito! Orden #{id} en proceso.",
    ordersTitle: "Mis pedidos de Impulso Social",
    noOrders: "Todavía no realizaste ningún pedido SMM. ¡Probá impulsar tu primer post arriba!",
    colDate: "Fecha",
    colService: "Servicio",
    colLink: "Enlace",
    colQty: "Cantidad",
    colCost: "Costo",
    colStatus: "Estado",
    loading: "Cargando catálogo de servicios...",
    statusProcessing: "En proceso",
    statusCompleted: "Completado",
    statusCanceled: "Cancelado",
  },
  en: {
    badge: "Social Boost · SMM",
    title: "Grow your social media accounts instantly",
    subtitle:
      "Followers, views, likes and members with non-drop guarantee. Pay with your earned points or top up balance.",
    availableBalance: "Available balance",
    rechargeBtn: "+ Top up balance",
    selectNetwork: "1. Choose social network",
    allNetworks: "All",
    searchPlaceholder: "Search service (e.g. views, followers, members, likes...)",
    selectCategory: "2. Category",
    selectService: "3. Service",
    linkLabel: "4. Profile, video or post link",
    linkPlaceholder: "https://tiktok.com...",
    quantityLabel: "5. Quantity",
    minMax: "Min: {min} · Max: {max}",
    ratePer1k: "{rate} pts / 1,000",
    guaranteeBadge: "Non-Drop / Refill Guarantee",
    summaryTitle: "Order summary",
    totalPoints: "Total to pay",
    equivUsd: "USD equivalent",
    submitBtn: "Place Order Now",
    submittingBtn: "Processing order...",
    insufficientPoints:
      "Not enough points for this order. Top up balance or complete tasks.",
    orderSuccess: "Order placed successfully! Order #{id} is processing.",
    ordersTitle: "My Social Boost Orders",
    noOrders: "You haven't placed any SMM orders yet. Boost your first post above!",
    colDate: "Date",
    colService: "Service",
    colLink: "Link",
    colQty: "Quantity",
    colCost: "Cost",
    colStatus: "Status",
    loading: "Loading service catalog...",
    statusProcessing: "Processing",
    statusCompleted: "Completed",
    statusCanceled: "Canceled",
  },
  pt: {
    badge: "Impulso Social · SMM",
    title: "Faça suas redes sociais crescerem na hora",
    subtitle:
      "Seguidores, visualizações, curtidas e membros com garantia sem quedas. Pague com seus pontos ou recarregando saldo.",
    availableBalance: "Saldo disponível",
    rechargeBtn: "+ Recarregar saldo",
    selectNetwork: "1. Escolha a rede social",
    allNetworks: "Todas",
    searchPlaceholder: "Buscar serviço (ex. visualizações, seguidores, membros...)",
    selectCategory: "2. Categoria",
    selectService: "3. Serviço",
    linkLabel: "4. Link do perfil, vídeo ou publicação",
    linkPlaceholder: "https://tiktok.com...",
    quantityLabel: "5. Quantidade",
    minMax: "Mínimo: {min} · Máximo: {max}",
    ratePer1k: "{rate} pts / 1.000",
    guaranteeBadge: "Garantia Sem Quedas / Refill",
    summaryTitle: "Resumo do pedido",
    totalPoints: "Total a pagar",
    equivUsd: "Equivalente em USD",
    submitBtn: "Fazer Pedido Agora",
    submittingBtn: "Processando pedido...",
    insufficientPoints:
      "Pontos insuficientes para este pedido. Recarregue saldo ou conclua tarefas.",
    orderSuccess: "Pedido enviado com sucesso! Ordem #{id} em processamento.",
    ordersTitle: "Meus pedidos de Impulso Social",
    noOrders: "Você ainda não fez nenhum pedido SMM. Impulsione seu primeiro post acima!",
    colDate: "Data",
    colService: "Serviço",
    colLink: "Link",
    colQty: "Quantidade",
    colCost: "Custo",
    colStatus: "Status",
    loading: "Carregando catálogo de serviços...",
    statusProcessing: "Em andamento",
    statusCompleted: "Concluído",
    statusCanceled: "Cancelado",
  },
};

const NETWORK_CARDS = [
  {
    id: "all",
    name: "Todas",
    keywords: [],
    accent: "from-orange-500/20 to-amber-500/10 border-orange-500/40 text-orange-400",
    icon: <Sparkles className="w-6 h-6" />,
  },
  {
    id: "tiktok",
    name: "TikTok",
    keywords: ["tiktok"],
    accent: "from-pink-500/20 to-cyan-500/10 border-pink-500/40 text-pink-400",
    icon: <Music2 className="w-6 h-6" />,
  },
  {
    id: "telegram",
    name: "Telegram",
    keywords: ["telegram"],
    accent: "from-sky-500/20 to-blue-500/10 border-sky-500/40 text-sky-400",
    icon: <Send className="w-6 h-6" />,
  },
  {
    id: "instagram",
    name: "Instagram",
    keywords: ["instagram"],
    accent: "from-fuchsia-500/20 to-orange-500/10 border-fuchsia-500/40 text-fuchsia-400",
    icon: <Camera className="w-6 h-6" />,
  },
  {
    id: "youtube",
    name: "YouTube",
    keywords: ["youtube"],
    accent: "from-red-500/20 to-rose-500/10 border-red-500/40 text-red-400",
    icon: <Youtube className="w-6 h-6" />,
  },
  {
    id: "facebook",
    name: "Facebook",
    keywords: ["facebook"],
    accent: "from-blue-600/20 to-indigo-500/10 border-blue-500/40 text-blue-400",
    icon: <Share2 className="w-6 h-6" />,
  },
  {
    id: "twitter",
    name: "X (Twitter)",
    keywords: ["twitter", "x.com", "tweet"],
    accent: "from-slate-400/20 to-zinc-500/10 border-slate-400/40 text-slate-200",
    icon: <MessageSquare className="w-6 h-6" />,
  },
  {
    id: "spotify",
    name: "Spotify / Otros",
    keywords: ["spotify", "twitch", "discord", "kick", "threads"],
    accent: "from-emerald-500/20 to-green-500/10 border-emerald-500/40 text-emerald-400",
    icon: <Radio className="w-6 h-6" />,
  },
];

export default function ImpulsoSocial({ onGoRecharge, userProfile }) {
  const { user, token } = useLatamBucks();
  const { lang } = useI18n();
  const t = LABELS[lang] || LABELS.es;

  const [services, setServices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [earnedAndRechargePoints, setEarnedAndRechargePoints] = useState(0);
  const [refundPoints, setRefundPoints] = useState(0);
  const [promoBonusPoints, setPromoBonusPoints] = useState(0);
  const balancePoints = earnedAndRechargePoints + refundPoints;
  const [loading, setLoading] = useState(true);

  const [selectedNetwork, setSelectedNetwork] = useState("tiktok");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [link, setLink] = useState("");
  const [quantity, setQuantity] = useState(1000);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);


  useEffect(() => {
    let active = true;
    async function initData() {
      setLoading(true);
      try {
        const headers = {
          apikey: SUPABASE_ANON_KEY,
        };
        if (token) {
          headers.Authorization = "Bearer " + token;
        }

        const srvRes = await fetch(
          SUPABASE_URL +
            "/rest/v1/smm_services?active=eq.true&select=*&order=category.asc,user_rate_points.asc&limit=1000",
          { headers }
        );
        const srvData = await srvRes.json();
        if (!active) return;
        setServices(Array.isArray(srvData) ? srvData : []);

                if (user?.id && token) {
          const [perfRes, ordRes] = await Promise.all([
            fetch(
              SUPABASE_URL +
                "/rest/v1/perfiles?id=eq." +
                user.id +
                "&select=saldo_disponible,saldo_promocion,saldo_reembolso_smm",
              { headers }
            ),
            fetch(
              SUPABASE_URL +
                "/rest/v1/smm_orders?user_id=eq." +
                user.id +
                "&select=*,smm_services(name,category)&order=created_at.desc&limit=30",
              { headers }
            ),
          ]);

          const perfData = await perfRes.json();
          const ordData = await ordRes.json();
          if (!active) return;

          if (Array.isArray(perfData) && perfData.length > 0) {
            const row = perfData.at(0);
            const disp = Number(row.saldo_disponible || 0);
            const rawPromo = Number(row.saldo_promocion || 0);
            const reemb = Number(row.saldo_reembolso_smm || 0);
            const promoGastable = Math.max(0, rawPromo - 500);

            setEarnedAndRechargePoints(disp + promoGastable);
            setRefundPoints(reemb);
            setPromoBonusPoints(Math.min(rawPromo, 500));
          }
          if (Array.isArray(ordData)) {
            setOrders(ordData);
          }
        }

      } catch (err) {
        console.error("Error cargando Impulso Social:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    initData();
    return () => {
      active = false;
    };
  }, [token, user?.id]);

   const filteredServices = useMemo(() => {
    const netObj = NETWORK_CARDS.find((n) => n.id === selectedNetwork);
    const rawQ = search.trim().toLowerCase();

    const wordMap = {
      seguidores: ["followers", "follower", "seguidores"],
      seguidor: ["followers", "follower", "seguidor"],
      vistas: ["views", "view", "vistas"],
      vista: ["views", "view", "vista"],
      visualizaciones: ["views", "view"],
      visualizacoes: ["views", "view"],
      reproducciones: ["views", "plays", "reproducciones"],
      reproducoes: ["views", "plays"],
      likes: ["likes", "like"],
      gusta: ["likes", "like"],
      curtidas: ["likes", "like"],
      curtida: ["likes", "like"],
      miembros: ["members", "member", "miembros"],
      membros: ["members", "member", "membros"],
      suscriptores: ["subscribers", "subscriber", "suscriptores"],
      inscritos: ["subscribers", "subscriber", "inscritos"],
      comentarios: ["comments", "comment", "comentarios"],
      compartidos: ["shares", "share", "repost"],
      compartilhamentos: ["shares", "share", "repost"],
      reacciones: ["reactions", "reaction"],
      reacoes: ["reactions", "reaction"],
      guardados: ["saves", "save"],
      salvos: ["saves", "save"],
      horas: ["watch time", "watchtime", "hours"],
      oyentes: ["listeners", "plays"],
      ouvintes: ["listeners", "plays"],
      canal: ["channel", "canal"],
      grupo: ["group", "grupo"],
      perfil: ["profile", "perfil"],
      video: ["video", "reels", "shorts"],
      vivo: ["live", "livestream"],
    };

    const ignoreWords = ["de", "en", "para", "por", "con", "el", "la", "los", "las", "me", "do", "da", "dos", "das", "em", "no", "na"];
    const words = rawQ
      .split(/\s+/)
      .filter((w) => w && !ignoreWords.includes(w));

    const otherNetworks = ["tiktok", "telegram", "instagram", "youtube", "facebook", "twitter", "spotify", "twitch", "discord"];
    const searchingSpecificNetwork = otherNetworks.some((n) => rawQ.includes(n));

    return services.filter((s) => {
      const fullText = (String(s.category || "") + " " + String(s.name || "")).toLowerCase();

      if (!searchingSpecificNetwork && netObj && netObj.keywords.length > 0) {
        const matchesNet = netObj.keywords.some((kw) => fullText.includes(kw));
        if (!matchesNet) return false;
      }

      for (let i = 0; i < words.length; i++) {
        const w = words.at(i);
        const variants = wordMap[w] || [w];
        const matchesWord = variants.some((v) => fullText.includes(v));
        if (!matchesWord) return false;
      }

      return true;
    });
  }, [services, selectedNetwork, search]);


 const categories = useMemo(() => {
    return Array.from(new Set(filteredServices.map((s) => s.category)));
  }, [filteredServices]);

  useEffect(() => {
    if (categories.length > 0 && !categories.includes(selectedCategory)) {
      setSelectedCategory(categories.at(0));
    } else if (categories.length === 0) {
      setSelectedCategory("");
    }
  }, [categories, selectedCategory]);

  const categoryServices = useMemo(() => {
    return filteredServices.filter((s) => s.category === selectedCategory);
  }, [filteredServices, selectedCategory]);

  useEffect(() => {
    if (categoryServices.length > 0) {
      const exists = categoryServices.some((s) => String(s.id) === String(selectedServiceId));
      if (!exists) {
        const first = categoryServices.at(0);
        setSelectedServiceId(String(first.id));
        setQuantity(Math.max(first.min_qty, 100));
      }
    } else {
      setSelectedServiceId("");
    }
  }, [categoryServices, selectedServiceId]);

  const currentService = useMemo(() => {
    return categoryServices.find((s) => String(s.id) === String(selectedServiceId)) || null;
  }, [categoryServices, selectedServiceId]);

  const totalPoints = useMemo(() => {
    if (!currentService || !quantity || quantity <= 0) return 0;
    return Number(((Number(quantity) / 1000) * Number(currentService.user_rate_points)).toFixed(2));
  }, [currentService, quantity]);

  const totalUsd = useMemo(() => {
    return (totalPoints / 1000).toFixed(2);
  }, [totalPoints]);

  const hasEnoughBalance = balancePoints >= totalPoints && totalPoints > 0;

  async function handleOrderSubmit(e) {
    e.preventDefault();
    if (!currentService || !link.trim() || submitting) return;

    const session = getStoredSession();
    if (!session?.accessToken) {
      setFeedback({ type: "error", text: "Iniciá sesión nuevamente para realizar un pedido." });
      return;
    }

    setFeedback(null);
    setSubmitting(true);

    try {
      const res = await fetch(SUPABASE_URL + "/functions/v1/create-smm-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: "Bearer " + session.accessToken,
        },
        body: JSON.stringify({
          service_id: currentService.id,
          link: link.trim(),
          quantity: Number(quantity),
        }),
      });

      const data = await res.json();
      if (!res.ok || data?.error) {
        throw new Error(data?.error || "Error al procesar el pedido");
      }

           setRefundPoints((prevReemb) => {
        const usadoDeReemb = Math.min(prevReemb, totalPoints);
        const restante = totalPoints - usadoDeReemb;
        if (restante > 0) {
          setEarnedAndRechargePoints((prevDisp) =>
            Number(Math.max(0, prevDisp - restante).toFixed(2))
          );
        }
        return Number(Math.max(0, prevReemb - usadoDeReemb).toFixed(2));
      });
      if (data?.order) {
        setOrders((prev) => [
          {
            ...data.order,
            smm_services: { name: currentService.name, category: currentService.category },
          },
          ...prev,
        ]);
      }


      setLink("");
      setFeedback({
        type: "success",
        text: t.orderSuccess.replace("{id}", data?.order?.provider_order_id || "OK"),
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Error inesperado al enviar el pedido",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6 text-slate-100">
           {/* Cabecera + Saldo disponible */}
      <div className="bg-[#13161f] border border-slate-800/80 rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-orange-500/15 text-orange-400 border border-orange-500/30">
            🚀 {t.badge}
          </span>
          <h1 className="text-2xl font-bold text-white">{t.title}</h1>
          <p className="text-sm text-slate-400 max-w-2xl">{t.subtitle}</p>
        </div>

        <div className="bg-gradient-to-br from-indigo-950/95 via-[#17162b] to-purple-950/90 border border-indigo-500/30 rounded-xl p-4 min-w-[280px] flex flex-col gap-2.5">
          {/* 1. Saldo Disponible */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="block text-[11px] font-medium text-indigo-300">
                Saldo disponible (tareas y recargas)
              </span>
              <span className="text-xl font-extrabold text-white">
                {earnedAndRechargePoints.toLocaleString("es-AR")}{" "}
                <span className="text-xs font-normal text-indigo-300">pts</span>
              </span>
            </div>
            <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
              ${(earnedAndRechargePoints / 1000).toFixed(2)} USD
            </span>
          </div>

          {/* 2. Saldo de Reembolso */}
          <div className="flex items-center justify-between gap-3 border-t border-indigo-500/20 pt-2">
            <div>
              <span className="block text-[11px] font-medium text-sky-300">
                Saldo de reembolso (crédito SMM)
              </span>
              <span className="text-sm font-bold text-sky-200">
                {refundPoints.toLocaleString("es-AR")} pts
              </span>
            </div>
            <span className="text-[11px] text-sky-300/80">
              ${(refundPoints / 1000).toFixed(2)} USD
            </span>
          </div>

          {/* 3. Saldo No Disponible (Bono Regalo) */}
          <div className="flex items-center justify-between gap-3 border-t border-indigo-500/20 pt-2 bg-amber-500/5 -mx-2 px-2 py-1.5 rounded-lg">
            <div>
              <span className="block text-[11px] font-medium text-amber-300">
                Saldo no disponible (bono regalo)
              </span>
              <span className="text-[10px] text-amber-200/70">
                Exclusivo para campañas internas
              </span>
            </div>
            <span className="text-xs font-bold text-amber-400 shrink-0">
              {promoBonusPoints.toLocaleString("es-AR")} pts
            </span>
          </div>
        </div>
      </div>


      {/* 1. Tarjetas Visuales de Redes Sociales */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-300">{t.selectNetwork}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {NETWORK_CARDS.map((net) => {
            const isSelected = selectedNetwork === net.id;
            const cardClass = isSelected
              ? "flex flex-col items-center justify-center gap-2 p-3.5 rounded-xl border transition-all bg-gradient-to-b " +
                net.accent +
                " ring-2 ring-orange-500/60 scale-[1.02]"
              : "flex flex-col items-center justify-center gap-2 p-3.5 rounded-xl border transition-all bg-[#13161f] border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200";

            return (
              <button
                key={net.id}
                type="button"
                onClick={() => setSelectedNetwork(net.id)}
                className={cardClass}
              >
                <div className={isSelected ? "" : "opacity-80"}>{net.icon}</div>
                <span className="text-xs font-semibold text-center leading-tight">
                  {net.id === "all" ? t.allNetworks : net.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Formulario Principal + Calculadora en Tiempo Real */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleOrderSubmit}
          className="lg:col-span-2 bg-[#13161f] border border-slate-800/80 rounded-2xl p-6 space-y-5"
        >
          <div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-[#0d0f14] border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none"
            />
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-slate-400">{t.loading}</div>
          ) : (
            <>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  {t.selectCategory}
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full bg-[#0d0f14] border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

                <label className="block text-xs font-semibold text-slate-300">
                  {t.selectService}
                </label>
                <select
                  value={selectedServiceId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedServiceId(id);
                    const found = categoryServices.find((s) => String(s.id) === id);
                    if (found) setQuantity(Math.max(found.min_qty, 100));
                  }}
                  className="w-full bg-[#0d0f14] border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white outline-none"
                >
                  {categoryServices.map((srv) => (
                    <option key={srv.id} value={srv.id}>
                      #{srv.id} · {srv.name} — ({srv.user_rate_points} pts / 1K)
                    </option>
                  ))}
                </select>

                {currentService && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-medium">
                      ✓ {t.guaranteeBadge}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300">
                      {t.ratePer1k.replace("{rate}", currentService.user_rate_points)}
                    </span>
                  </div>
                )}              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  {t.linkLabel}
                </label>
                <input
                  type="url"
                  required
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder={t.linkPlaceholder}
                  className="w-full bg-[#0d0f14] border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-300">
                    {t.quantityLabel}
                  </label>
                  {currentService && (
                    <span className="text-xs text-slate-400">
                      {t.minMax
                        .replace("{min}", currentService.min_qty.toLocaleString())
                        .replace("{max}", currentService.max_qty.toLocaleString())}
                    </span>
                  )}
                </div>

                <input
                  type="number"
                  required
                  min={currentService?.min_qty || 1}
                  max={currentService?.max_qty || 1000000}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full bg-[#0d0f14] border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white outline-none"
                />

                {currentService && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {[currentService.min_qty, 500, 1000, 5000]
                      .filter(
                        (v, i, arr) =>
                          v >= currentService.min_qty &&
                          v <= currentService.max_qty &&
                          arr.indexOf(v) === i
                      )
                      .map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setQuantity(preset)}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition"
                        >
                          {preset.toLocaleString()}
                        </button>
                      ))}
                  </div>
                )}
              </div>

              {feedback && (
                <div
                  className={
                    feedback.type === "success"
                      ? "p-3.5 rounded-xl text-sm border bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                      : "p-3.5 rounded-xl text-sm border bg-red-500/15 border-red-500/40 text-red-300"
                  }
                >
                  {feedback.text}
                </div>
              )}

              {!hasEnoughBalance && totalPoints > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs">
                  ⚠️ {t.insufficientPoints}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !hasEnoughBalance || !currentService || !link.trim()}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-orange-500/20 transition"
              >
                {submitting ? t.submittingBtn : t.submitBtn}
              </button>
            </>
          )}
        </form>

            {/* Columna Lateral: Resumen en Tiempo Real + Métodos de Pago */}
        <div className="space-y-4 h-fit">
          <div className="bg-[#13161f] border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
                {t.summaryTitle}
              </h3>

              {currentService && (
                <div className="space-y-2 text-xs text-slate-400">
                  <p className="text-slate-200 font-semibold text-sm leading-snug">
                    {currentService.name}
                  </p>
                  <p>{currentService.category}</p>
                </div>
              )}

              <div className="bg-[#0d0f14] border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">{t.totalPoints}</span>
                  <span className="text-xl font-extrabold text-orange-400">
                    {totalPoints.toLocaleString("es-AR")} pts
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs border-t border-slate-800/80 pt-2">
                  <span className="text-slate-500">{t.equivUsd}</span>
                  <span className="text-emerald-400 font-semibold">${totalUsd} USD</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-400 border-t border-slate-800 pt-4">
              <p>• 1.000 puntos = $1.00 USD</p>
              <p>• Inicio automático en pocos minutos</p>
              <p>• Reembolso automático en puntos si una orden es rechazada</p>
            </div>
          </div>

          <RecargaSaldo />
        </div>
      </div>


      {/* 3. Historial de Pedidos del Usuario */}
      <div className="bg-[#13161f] border border-slate-800/80 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-white">{t.ordersTitle}</h2>

        {orders.length === 0 ? (
          <p className="text-sm text-slate-400 py-4">{t.noOrders}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs text-slate-400">
                  <th className="py-3 px-3">{t.colDate}</th>
                  <th className="py-3 px-3">{t.colService}</th>
                  <th className="py-3 px-3">{t.colLink}</th>
                  <th className="py-3 px-3">{t.colQty}</th>
                  <th className="py-3 px-3">{t.colCost}</th>
                  <th className="py-3 px-3">{t.colStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-800/30">
                    <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                      {new Date(ord.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3 text-slate-200 font-medium max-w-[240px] truncate">
                      {ord.smm_services?.name || "#" + ord.service_id}
                    </td>
                    <td className="py-3 px-3 text-indigo-400 max-w-[180px] truncate">
                      <a href={ord.link} target="_blank" rel="noreferrer" className="hover:underline">
                        {ord.link}
                      </a>
                    </td>
                    <td className="py-3 px-3 text-slate-200 font-semibold">
                      {Number(ord.quantity).toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-orange-400 font-semibold">
                      {Number(ord.charge_points).toLocaleString()} pts
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-500/15 text-sky-400 border border-sky-500/30">
                        {ord.status === "completed"
                          ? t.statusCompleted
                          : ord.status === "canceled"
                          ? t.statusCanceled
                          : t.statusProcessing}
                     </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}


