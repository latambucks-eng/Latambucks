import React, { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n/LanguageContext";
import { Sparkles, Music2, Send, Camera, Youtube, Share2, MessageSquare, Radio } from "lucide-react";


const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || "https://ednvcqdyeakdsssrpgdg.supabase.co/";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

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
const { lang } = useI18n();
const t = LABELS[lang] || LABELS.es;
const [services, setServices] = useState([]);
const [orders, setOrders] = useState([]);
const [balancePoints, setBalancePoints] = useState(
Number(userProfile?.saldo_disponible || 0)
);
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
if (userProfile?.saldo_disponible !== undefined) {
setBalancePoints(Number(userProfile.saldo_disponible));
}
}, [userProfile]);
useEffect(() => {
let active = true;
async function initData() {
setLoading(true);
try {
const session = getStoredSession();
const authToken = session?.accessToken || SUPABASE_ANON_KEY;
const headers = {
apikey: SUPABASE_ANON_KEY,
Authorization: Bearer ${authToken},
};
const srvRes = await fetch(
${SUPABASE_URL}/rest/v1/smm_services?active=eq.true&select=*&order=category.asc,user_rate_points.asc&limit=1000,
{ headers }
);
const srvData = await srvRes.json();
if (!active) return;
setServices(Array.isArray(srvData) ? srvData : []);
if (session?.userId && session?.accessToken) {
const [perfRes, ordRes] = await Promise.all([
fetch(
${SUPABASE_URL}/rest/v1/perfiles?id=eq.${session.userId}&select=saldo_disponible,
{ headers }
),
fetch(
${SUPABASE_URL}/rest/v1/smm_orders?user_id=eq.${session.userId}&select=*,smm_services(name,category)&order=created_at.desc&limit=30,
{ headers }
),
]);
const perfData = await perfRes.json();
const ordData = await ordRes.json();
if (!active) return;
if (Array.isArray(perfData) && perfData[0]) {
setBalancePoints(Number(perfData[0].saldo_disponible || 0));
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
}, []);
const filteredServices = useMemo(() => {
const netObj = NETWORK_CARDS.find((n) => n.id === selectedNetwork);
const q = search.trim().toLowerCase();
return services.filter((s) => {
const fullText = ${s.category} ${s.name}.toLowerCase();
if (netObj && netObj.keywords.length > 0) {
const matchesNet = netObj.keywords.some((kw) => fullText.includes(kw));
if (!matchesNet) return false;
}
if (q && !fullText.includes(q)) return false;
return true;
});
}, [services, selectedNetwork, search]);
const categories = useMemo(() => {
return Array.from(new Set(filteredServices.map((s) => s.category)));
}, [filteredServices]);
useEffect(() => {
if (categories.length > 0 && !categories.includes(selectedCategory)) {
setSelectedCategory(categories[0]);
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
const first = categoryServices[0];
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
const res = await fetch(${SUPABASE_URL}/functions/v1/create-smm-order, {
method: "POST",
headers: {
"Content-Type": "application/json",
apikey: SUPABASE_ANON_KEY,
Authorization: Bearer ${session.accessToken},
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
setBalancePoints((prev) => Number(Math.max(0, prev - totalPoints).toFixed(2)));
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

{/* Cabecera + Saldo disponible */}



🚀 {t.badge}

{t.title}
{t.subtitle}
{t.availableBalance}


{balancePoints.toLocaleString("es-AR")}{" "}
pts


${(balancePoints / 1000).toFixed(2)} USD


{onGoRecharge && (

{t.rechargeBtn}

)}

{/* 1. Tarjetas Visuales de Redes Sociales */}

{t.selectNetwork}

{NETWORK_CARDS.map((net) => {
const isSelected = selectedNetwork === net.id;
return (
<button
key={net.id}
type="button"
onClick={() => setSelectedNetwork(net.id)}
className={flex flex-col items-center justify-center gap-2 p-3.5 rounded-xl border transition-all ${ isSelected ? bg-gradient-to-b ${net.accent} ring-2 ring-orange-500/60 scale-[1.02] : "bg-[#13161f] border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200" }}
>
<div className={isSelected ? "" : "opacity-80"}>{net.icon}

{net.id === "all" ? t.allNetworks : net.name}


);
})}

{/* 2. Formulario Principal + Calculadora en Tiempo Real */}



<input
type="text"
value={search}
onChange={(e) => setSearch(e.target.value)}
placeholder={t.searchPlaceholder}
className="w-full bg-[#0d0f14] border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none"
/>
{loading ? (
{t.loading}
) : (
<>
{t.selectCategory}
<select
value={selectedCategory}
onChange={(e) => setSelectedCategory(e.target.value)}
className="w-full bg-[#0d0f14] border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white outline-none"
>
{categories.map((cat) => (

{cat}

))}

{t.selectService}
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

#{srv.id} · {srv.name} — ({srv.user_rate_points} pts / 1K)

))}
{currentService && (


✓ {t.guaranteeBadge}


{t.ratePer1k.replace("{rate}", currentService.user_rate_points)}


)}
{t.linkLabel}
<input
type="url"
required
value={link}
onChange={(e) => setLink(e.target.value)}
placeholder={t.linkPlaceholder}
className="w-full bg-[#0d0f14] border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none"
/>
{t.quantityLabel}
{currentService && (

{t.minMax
.replace("{min}", currentService.min_qty.toLocaleString())
.replace("{max}", currentService.max_qty.toLocaleString())}

)}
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

))}

)}
{feedback && (
<div
className={p-3.5 rounded-xl text-sm border ${ feedback.type === "success" ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" : "bg-red-500/15 border-red-500/40 text-red-300" }}
>
{feedback.text}

)}
{!hasEnoughBalance && totalPoints > 0 && (

⚠️ {t.insufficientPoints}

)}
<button
type="submit"
disabled={submitting || !hasEnoughBalance || !currentService || !link.trim()}
className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-orange-500/20 transition"
>
{submitting ? t.submittingBtn : t.submitBtn}

</>
)}
{/* Tarjeta Lateral: Resumen en Tiempo Real */}



{t.summaryTitle}
{currentService && (
{currentService.name}
{currentService.category}
)}
{t.totalPoints}

{totalPoints.toLocaleString("es-AR")} pts



{t.equivUsd}
${totalUsd} USD


• 1.000 puntos = $1.00 USD
• Inicio automático en pocos minutos
• Reembolso automático en puntos si una orden es rechazada
{/* 3. Historial de Pedidos del Usuario */}

{t.ordersTitle}
{orders.length === 0 ? (
{t.noOrders}
) : (
{orders.map((ord) => (
))}

{t.colDate}	{t.colService}	{t.colLink}	{t.colQty}	{t.colCost}	{t.colStatus}
{new Date(ord.created_at).toLocaleDateString()}
	{ord.smm_services?.name || #${ord.service_id}}		{Number(ord.quantity).toLocaleString()}	{Number(ord.charge_points).toLocaleString()} pts	

)}


);
}
