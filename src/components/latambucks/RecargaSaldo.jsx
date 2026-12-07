import React, { useState } from "react";
import { useI18n } from "@/lib/i18n/LanguageContext";
import { getRecargas } from "@/lib/i18n/content/recargas";
import { Bitcoin, Wallet, ShieldCheck } from "lucide-react";
import RecargaCripto from "@/components/latambucks/RecargaCripto";
import RecargaPayPal from "@/components/latambucks/RecargaPayPal";

const LEGAL_NOTE = {
  es: "Al recargar saldo aceptás nuestros Términos y Condiciones. El saldo acreditado es crédito interno exclusivo para consumo en la plataforma y no es retirable ni reembolsable a dinero externo.",
  en: "By topping up your balance, you agree to our Terms and Conditions. Credited balance is internal credit exclusively for use on the platform and cannot be withdrawn or refunded to external money.",
  pt: "Ao recarregar saldo, você aceita nossos Termos e Condições. O saldo creditado é crédito interno exclusivo para uso na plataforma e não é sacável nem reembolsável para dinheiro externo.",
};

// Recarga de saldo publicitario: cripto (NOWPayments) o PayPal Business.
// Ambos métodos acreditan en perfiles.saldo_promocion.
export default function RecargaSaldo() {
  const { lang } = useI18n();
  const c = getRecargas(lang);
  const [tab, setTab] = useState("crypto");

  return (
    <div className="rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-500/10 via-card to-card p-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/25">
          <Wallet className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">{c.title}</p>
          <p className="text-[11px] text-muted-foreground">{c.sub}</p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setTab("crypto")}
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-semibold transition ${
            tab === "crypto"
              ? "border-amber-500/50 bg-amber-500/10 text-amber-400"
              : "border-border bg-card text-muted-foreground hover:border-amber-500/30"
          }`}
        >
          <Bitcoin className="h-3.5 w-3.5" />
          {c.tabs.crypto}
        </button>
        <button
          type="button"
          onClick={() => setTab("paypal")}
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-semibold transition ${
            tab === "paypal"
              ? "border-sky-500/50 bg-sky-500/10 text-sky-300"
              : "border-border bg-card text-muted-foreground hover:border-sky-500/30"
          }`}
        >
          <Wallet className="h-3.5 w-3.5" />
          {c.tabs.paypal}
        </button>
      </div>

      <div className="mt-3">
        {tab === "crypto" ? <RecargaCripto /> : <RecargaPayPal />}
      </div>

      {/* Aviso legal visible antes de recargar */}
      <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-800/80 bg-slate-950/60 p-2.5 text-[11px] leading-relaxed text-slate-400">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400/80" />
        <p>{LEGAL_NOTE[lang] || LEGAL_NOTE.es}</p>
      </div>
    </div>
  );
}
