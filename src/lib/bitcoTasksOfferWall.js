// ============================================================
// LatamBucks — Muro de ofertas de BitcoTasks
// ------------------------------------------------------------
// BITCOTASKS_API_KEY es la clave de sitio de BitcoTasks (identificador de la
// aplicación en su panel). El marcador {UID} se reemplaza por el UUID de
// Supabase del usuario autenticado: es el mismo id que llega en el postback
// (user_id) y con el que la Edge Function acredita los puntos.
//
// Formato oficial (bitcotasks.com/documentations):
//   https://bitcotasks.com/offerwall/[API_KEY]/[USER_ID]
// ============================================================

import { callEdgeFunction } from "@/lib/supabaseClient";

export const BITCOTASKS_API_KEY = "uvbyuiaiik5hs28nrv693loh5p1d68";

export const BITCOTASKS_OFFERWALL_URL = `https://bitcotasks.com/offerwall/${BITCOTASKS_API_KEY}/{UID}`;

export const BITCOTASKS_LOGO_URL = "https://bitcotasks.com/assets/bitconexus/img/logo12.png";

// Encuestas individuales del proveedor (Survey API). Se piden al servidor con
// el id del usuario para que cada tarjeta acredite con el postback correcto.
export async function fetchBitcoTasksSurveys(token) {
  return await callEdgeFunction("get-bitcotasks-surveys", token);
}

// Construye la URL del muro con el id del usuario.
export function buildBitcoTasksUrl(userId) {
  if (!userId) return "";
  return BITCOTASKS_OFFERWALL_URL.replace("{UID}", encodeURIComponent(userId));
}

// Abre el muro en una pestaña aparte (navegador externo) por si el
// WebView bloquea el iframe.
export function openBitcoTasksOfferWall(user) {
  if (!user?.id) return;
  window.open(buildBitcoTasksUrl(user.id), "_blank", "noopener,noreferrer");
}
