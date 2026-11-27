import React, { useState } from 'react';

export function BotonAlertaFacebook({ encuesta }) {
  const [copiado, setCopiado] = useState(false);

  const manejarCompartir = async () => {
    // Ajusta los nombres de las propiedades según cómo vengan de tu consulta a Supabase
    const recompensa = encuesta.reward || encuesta.payout || encuesta.puntos || "Puntos extra";
    const tiempo = encuesta.duration || encuesta.minutos || "5-10";
    const paises = encuesta.countries || encuesta.pais || "Toda Latinoamérica";

    const textoAlerta = 
`🚨 ¡NUEVA ENCUESTA DISPONIBLE EN LATAMBUCKS! 🚨

💰 Recompensa: ${recompensa}
⏱️ Tiempo estimado: ${tiempo} min
🌎 Disponible en: ${paises}

⚡ Cupos limitados. Entra rápido antes de que se llene 👇
👉 https://latambucks.com`;

    try {
      // 1. Copia el texto al portapapeles
      await navigator.clipboard.writeText(textoAlerta);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 3000);

      // 2. Abre la ventana de compartir de Facebook
      const urlCompartir = `https://facebook.com{encodeURIComponent('https://latambucks.com')}`;
      window.open(urlCompartir, '_blank', 'width=600,height=550,noopener,noreferrer');
    } catch (error) {
      console.error("Error al copiar la alerta:", error);
      alert("No se pudo copiar el texto automáticamente. Intenta de nuevo.");
    }
  };

  return (
    <button
      onClick={manejarCompartir}
      className="flex items-center gap-2 bg-[#1877F2] hover:bg-[#166FE5] text-white font-medium text-sm px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
    >
      <span>📢</span>
      <span>{copiado ? "¡Texto copiado! Pégalo en FB" : "Alerta FB"}</span>
    </button>
  );
}
