import React, { useState } from "react";
import { useLatamBucks } from "@/lib/latambucksStore";
import { useI18n } from "@/lib/i18n/LanguageContext";
import { buildBitcoTasksUrl } from "@/lib/bitcoTasksOfferWall";
import { ExternalLink, Loader2, Info } from "lucide-react";
import Icon3D from "@/components/latambucks/Icon3D";

// ============================================================
// BitcoTasksOfferwall — muro de ofertas de BitcoTasks embebido
// ------------------------------------------------------------
// Carga el muro dentro de la app inyectando el UUID del usuario
// autenticado en la URL. Los puntos se acreditan por postback
// (Edge Function postback-bitcotasks), sin depender de la sesión.
// ============================================================

const TXT = {
  es: {
    sub: "Microtareas y ofertas verificadas por BitcoTasks.",
    open: "Abrir",
    loading: "Cargando el muro…",
    frameTitle: "Muro de ofertas de BitcoTasks",
    notice:
      "Completá cualquier oferta o tarea dentro del muro. Una vez que te la aprueben, canjeá tus puntos dentro del muro para recibirlos en tu saldo de LatamBucks.",
    signin: "Iniciá sesión para ver el muro de ofertas.",
  },
  en: {
    sub: "Microtasks and offers verified by BitcoTasks.",
    open: "Open",
    loading: "Loading the wall…",
    frameTitle: "BitcoTasks offerwall",
    notice:
      "Complete any offer or task inside the wall. Once approved, redeem your points inside the wall to receive them in your LatamBucks balance.",
    signin: "Sign in to see the offerwall.",
  },
  pt: {
    sub: "Microtarefas e ofertas verificadas pela BitcoTasks.",
    open: "Abrir",
    loading: "Carregando o mural…",
    frameTitle: "Mural de ofertas BitcoTasks",
    notice:
      "Complete qualquer oferta ou tarefa dentro do mural. Assim que for aprovada, resgate seus pontos dentro do mural para recebê-los no seu saldo do LatamBucks .",
    signin: "Entre na sua conta para ver o mural de ofertas.",
  },
};

export default function BitcoTasksOfferwall() {
  const { user } = useLatamBucks();
  const { lang } = useI18n();
  const txt = TXT[lang] || TXT.es;
  const [loading, setLoading] = useState(true);
  const url = user?.id ? buildBitcoTasksUrl(user.id) : "";

  const abrir = () => {
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Icon3D name="surveys" className="h-10 w-10 rounded-xl" />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-bold text-foreground">BitcoTasks</h3>
          <p className="text-xs text-muted-foreground">{txt.sub}</p>
        </div>
        <button
          type="button"
          onClick={abrir}
          className="flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400 transition hover:bg-emerald-500/20"
        >
          <ExternalLink className="h-3.5 w-3.5" /> {txt.open}
        </button>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-border bg-card">
        {loading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-card">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
            <p className="text-xs text-muted-foreground">{txt.loading}</p>
          </div>
        )}

        {url ? (
          <iframe
            src={url}
            title={txt.frameTitle}
            onLoad={() => setLoading(false)}
            allow="clipboard-write"
            width="100%"
            height="800"
            className="h-[800px] max-h-[85vh] min-h-[560px] w-full border-0 bg-white"
          />
        ) : (
          <div className="flex h-40 items-center justify-center px-6 text-center text-xs text-muted-foreground">
            {txt.signin}
          </div>
        )}
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-2.5 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        <p>{txt.notice}</p>
      </div>
    </div>
  );
}
