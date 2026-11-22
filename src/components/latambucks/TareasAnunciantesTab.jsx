import React, { useState } from "react";
import { useI18n } from "@/lib/i18n/LanguageContext";
import CampanasLocales from "@/components/latambucks/CampanasLocales";
import HistorialTareas from "@/components/latambucks/HistorialTareas";
import TimeWallEframe from "@/components/latambucks/TimeWallEframe";
import BitcoTasksOfferwall from "@/components/latambucks/BitcoTasksOfferwall";
import TaskSectionHeader from "@/components/latambucks/TaskSectionHeader";
import { tareasText } from "@/lib/i18n/content/tareas";
import Icon3D from "@/components/latambucks/Icon3D";

// Muros de ofertas externos disponibles en la pestaña.
const MUROS = [
  { id: "timewall", label: "TimeWall" },
  { id: "bitcotasks", label: "BitcoTasks" },
];

export default function TareasAnunciantesTab() {
  const { t, lang } = useI18n();
  const txt = tareasText(lang);
  const [muro, setMuro] = useState("timewall");
  return (
    <div className="space-y-6 px-4 pb-4">
      <header className="pt-1">
        <div className="flex items-center gap-3">
          <Icon3D name="megaphone" className="h-11 w-11 rounded-xl shadow-lg shadow-black/30" />
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">{t("tabs.tareas.title")}</h2>
            <p className="text-sm text-muted-foreground">
              {t("tabs.tareas.sub")}
            </p>
          </div>
        </div>
      </header>

      <section className="space-y-3">
        <TaskSectionHeader
          tone="blue"
          title={txt.proveedores.title}
          description={txt.proveedores.sub}
        />
        <div className="flex gap-2">
          {MUROS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMuro(m.id)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                muro === m.id
                  ? "border-orange-500/50 bg-orange-500/15 text-orange-400"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        {muro === "timewall" ? <TimeWallEframe /> : <BitcoTasksOfferwall />}
      </section>

      <section className="space-y-3">
        <TaskSectionHeader
          tone="violet"
          title={txt.latambucks.title}
          description={txt.latambucks.sub}
        />
        <CampanasLocales />
      </section>

      <HistorialTareas />
    </div>
  );
}

