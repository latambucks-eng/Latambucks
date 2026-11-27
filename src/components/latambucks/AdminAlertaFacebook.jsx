import React, { useState } from "react";
import { Share2, Check } from "lucide-react";

export default function AdminAlertaFacebook() {
  const [recompensa, setRecompensa] = useState("$0.80 USD (800 pts)");
  const [duracion, setDuracion] = useState("8 min");
  const [paises, setPaises] = useState("Argentina, México, Colombia y toda Latam");
  const [proveedor, setProveedor] = useState("CPX Research");
  const [copiado, setCopiado] = useState(false);

  const publicarAlerta = async () => {
    const texto = `🚨 ¡NUEVA ENCUESTA DISPONIBLE EN LATAMBUCKS! 🚨

🏢 Proveedor: ${proveedor}
💰 Recompensa: ${recompensa}
⏱️ Duración estimada: ${duracion}
🌎 Países: ${paises}

⚡ Cupos limitados. Entra rápido antes de que se llene 👇
👉 https://latambucks.com`;

    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 3000);

      const urlFB = `https://facebook.com{encodeURIComponent("https://latambucks.com")}`;
      window.open(urlFB, "_blank", "width=600,height=550,noopener,noreferrer");
    } catch (err) {
      alert("Error al copiar el texto");
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Share2 className="w-4 h-4 text-blue-500" />
          Publicar Alerta de Encuesta en Facebook
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
        <div>
          <label className="text-zinc-400 block mb-1">Proveedor</label>
          <input
            type="text"
            value={proveedor}
            onChange={(e) => setProveedor(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white"
            placeholder="Ej: CPX Research, TheoremReach"
          />
        </div>

        <div>
          <label className="text-zinc-400 block mb-1">Recompensa</label>
          <input
            type="text"
            value={recompensa}
            onChange={(e) => setRecompensa(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white"
            placeholder="Ej: $1.20 USD (1200 pts)"
          />
        </div>

        <div>
          <label className="text-zinc-400 block mb-1">Duración</label>
          <input
            type="text"
            value={duracion}
            onChange={(e) => setDuracion(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white"
            placeholder="Ej: 10 min"
          />
        </div>

        <div>
          <label className="text-zinc-400 block mb-1">Países disponibles</label>
          <input
            type="text"
            value={paises}
            onChange={(e) => setPaises(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white"
            placeholder="Ej: Argentina, México, Chile"
          />
        </div>
      </div>

      <button
        onClick={publicarAlerta}
        className="w-full bg-[#1877F2] hover:bg-[#166FE5] text-white font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        {copiado ? (
          <>
            <Check className="w-4 h-4" />
            ¡Copiado! Pégalo en tu grupo de Facebook
          </>
        ) : (
          <>
            <Share2 className="w-4 h-4" />
            Copiar Alerta y Abrir Facebook
          </>
        )}
      </button>
    </div>
  );
}
