import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  Send,
  ShieldCheck,
  Pin,
  Trash2,
  X,
  DollarSign,
  AlertCircle,
} from "lucide-react";
import { useLatamBucks } from "@/lib/latambucksStore";

const SUPABASE_URL = "https://ednvcqdyeakdsssrpgdg.supabase.co";
const SUPABASE_KEY = "sb_publishable_gF_BcQPjHQAykcpjjaNEfw_ZKZgJYyj";

const FLAGS = {
  AR: "🇦🇷",
  MX: "🇲🇽",
  CO: "🇨🇴",
  PE: "🇵🇪",
  CL: "🇨🇱",
  VE: "🇻🇪",
  EC: "🇪🇨",
  UY: "🇺🇾",
  PY: "🇵🇾",
  BO: "🇧🇴",
  BR: "🇧🇷",
  ES: "🇪🇸",
  US: "🇺🇸",
  PR: "🇵🇷",
  DO: "🇩🇴",
  CR: "🇨🇷",
  GT: "🇬🇹",
  HN: "🇭🇳",
  SV: "🇸🇻",
  NI: "🇳🇮",
  PA: "🇵🇦",
  CU: "🇨🇺",
};

function flagEmoji(code) {
  const c = String(code || "").trim().toUpperCase();
  if (FLAGS[c]) return FLAGS[c];
  if (/^[A-Z]{2}$/.test(c)) {
    return String.fromCodePoint(...[...c].map((ch) => 127397 + ch.charCodeAt(0)));
  }
  return "🌎";
}


function validarMensajeLocal(texto) {
  const clean = texto.trim();
  if (clean.length < 2) return "Escribí al menos 2 caracteres.";
  if (clean.length > 240) return "Máximo 240 caracteres por mensaje.";
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(clean)) {
    return "Por seguridad no se permite compartir correos electrónicos.";
  }
  if (/(https?:\/\/|www\.|t\.me\/|wa\.me\/|whatsapp|telegram|\.com\b|\.net\b|\.org\b|\.io\b)/i.test(clean)) {
    return "No se permiten enlaces externos ni redes sociales.";
  }
  const digits = clean.replace(/[^0-9]/g, "");
  if (digits.length >= 7) {
    return "Por seguridad no se permite compartir números de teléfono.";
  }
  return "";
}

export default function ChatComunidad() {
  const { user, token, isAdmin } = useLatamBucks();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [payoutIndex, setPayoutIndex] = useState(0);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [unread, setUnread] = useState(0);
  const listRef = useRef(null);
  const lastIdRef = useRef(null);
  const openRef = useRef(open);
  openRef.current = open;

  const scrollBottom = useCallback(() => {
    requestAnimationFrame(() => {
      if (listRef.current) {
        listRef.current.scrollTop = listRef.current.scrollHeight;
      }
    });
  }, []);

  const fetchChat = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/chat_mensajes?select=*&order=created_at.desc&limit=50`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (!res.ok) return;
      const rows = await res.json();
      if (!Array.isArray(rows)) return;
      const ordered = [...rows].reverse();
      const newest = ordered[ordered.length - 1];
      if (newest && lastIdRef.current && newest.id !== lastIdRef.current && !openRef.current) {
        setUnread((u) => Math.min(99, u + 1));
      }
      if (newest) lastIdRef.current = newest.id;
      setMessages(ordered);
    } catch {}
  }, [token]);

  const fetchPayouts = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/fn_retiros_en_vivo`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: "{}",
      });
      if (!res.ok) return;
      const rows = await res.json();
      if (Array.isArray(rows)) setPayouts(rows);
    } catch {}
  }, [token]);

  useEffect(() => {
    if (!user?.id || !token) return undefined;
    fetchChat();
    fetchPayouts();
    const interval = setInterval(fetchChat, open ? 3500 : 12000);
    return () => clearInterval(interval);
  }, [user?.id, token, open, fetchChat, fetchPayouts]);

  useEffect(() => {
    if (open) {
      setUnread(0);
      scrollBottom();
    }
  }, [open, messages.length, scrollBottom]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!user?.id || !token || sending) return;
    setError("");

    const validationError = isAdmin ? "" : validarMensajeLocal(text);
    if (validationError) {
      setError(validationError);
      return;
    }

    const clean = text.trim();
    if (!clean) return;

    setSending(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/chat_mensajes`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          usuario_id: user.id,
          alias: isAdmin ? "Admin LatamBucks" : `Usuario ${String(user.id).slice(0, 8)}`,
          mensaje: clean,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setError(errData?.message || "No se pudo enviar el mensaje.");
      } else {
        setText("");
        await fetchChat();
        scrollBottom();
      }
    } catch (err) {
      setError(err?.message || "Error al enviar el mensaje.");
    } finally {
      setSending(false);
    }
  };

  const togglePin = async (msg) => {
    if (!isAdmin || !token) return;
    await fetch(`${SUPABASE_URL}/rest/v1/chat_mensajes?id=eq.${msg.id}`, {
      method: "PATCH",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fijado: !msg.fijado }),
    });
    fetchChat();
  };

  const deleteMsg = async (id) => {
    if (!token) return;
    await fetch(`${SUPABASE_URL}/rest/v1/chat_mensajes?id=eq.${id}`, {
      method: "DELETE",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${token}`,
      },
    });
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const pinnedMsg = [...messages].reverse().find((m) => m.fijado);
    useEffect(() => {
    if (payouts.length <= 1) return undefined;
    const timer = setInterval(() => {
      setPayoutIndex((prev) => (prev + 1) % payouts.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [payouts.length]);

  const currentPayout = payouts.length > 0 ? payouts[payoutIndex % payouts.length] : null;

   return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border border-orange-500/50 bg-gradient-to-r from-orange-600 to-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-[0_10px_28px_-6px_rgba(249,115,22,0.75)] transition hover:scale-105 active:scale-95"
        >
          <MessageSquare className="h-4 w-4" />
          <span>Chat Comunidad</span>
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-950" />
          {unread > 0 && (
            <span className="ml-0.5 rounded-full bg-slate-950 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-300">
              +{unread}
            </span>
          )}
        </button>
      )}

      {open && (
        <div className="fixed bottom-3 right-3 z-50 flex h-[470px] w-[calc(100vw-1.5rem)] max-w-[370px] flex-col overflow-hidden rounded-2xl border border-orange-500/40 bg-[#0f131a]/95 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-orange-500/20 via-amber-500/10 to-transparent px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="font-display text-xs font-bold tracking-wide text-white">
                Comunidad LatamBucks
              </span>
              <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-amber-300">
                Moderado
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-emerald-500/20 bg-emerald-950/35 px-3 py-1.5 text-[11px]">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
              <DollarSign className="h-3 w-3" /> Pagos en vivo
            </span>
            {currentPayout ? (
              <div
                key={currentPayout.id}
                className="flex min-w-0 flex-1 items-center justify-end gap-1.5 truncate text-[11px] text-slate-200 transition-all duration-300"
              >
                <span>{flagEmoji(currentPayout.pais)}</span>
                <strong className="truncate font-semibold text-white">{currentPayout.alias}</strong>
                <span className="shrink-0 font-mono font-bold text-emerald-400">
                  +${Number(currentPayout.usd).toFixed(2)}
                </span>
                <span className="shrink-0 text-[10px] text-slate-400">({currentPayout.metodo})</span>
              </div>
            ) : (
              <span className="truncate text-[10px] text-slate-400">
                Pagos todos los viernes · Binance y PayPal
              </span>
            )}
          </div>


          {pinnedMsg && (
            <div className="flex items-start justify-between gap-2 border-b border-amber-500/30 bg-amber-500/15 px-3 py-2 text-[11px] text-amber-100">
              <div className="flex items-start gap-1.5">
                <Pin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <p className="leading-snug">
                  <strong className="text-amber-300">Aviso: </strong>
                  {pinnedMsg.mensaje}
                </p>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => togglePin(pinnedMsg)}
                  className="text-[10px] text-amber-300 underline"
                >
                  Quitar
                </button>
              )}
            </div>
          )}

          <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto p-3 text-xs">
            {messages.length === 0 && (
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3 text-center text-[11px] text-slate-400">
                <p>👋 ¡Bienvenido al chat! Compartí qué encuestas o tareas te están pagando mejor hoy.</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  (No se permiten correos, teléfonos ni enlaces externos).
                </p>
              </div>
            )}

            {messages.map((m) => {
              const mine = m.usuario_id === user?.id;
              return (
                <div
                  key={m.id}
                  className={`group rounded-xl border p-2.5 ${
                    m.es_admin
                      ? "border-amber-500/40 bg-gradient-to-r from-amber-500/15 to-orange-500/10"
                      : mine
                        ? "border-cyan-500/25 bg-cyan-950/25"
                        : "border-white/5 bg-white/[0.04]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span>{flagEmoji(m.pais)}</span>
                      <span
                        className={`text-[11px] font-bold ${
                          m.es_admin ? "text-amber-300" : "text-slate-200"
                        }`}
                      >
                        {m.alias}
                      </span>
                      {m.es_admin && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-black uppercase text-slate-950">
                          <ShieldCheck className="h-2.5 w-2.5" /> Admin
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-[9px] text-slate-500">
                        {new Date(m.created_at).toLocaleTimeString("es", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => togglePin(m)}
                          title="Fijar mensaje"
                          className="rounded p-0.5 text-slate-400 hover:text-amber-300"
                        >
                          <Pin className="h-3 w-3" />
                        </button>
                      )}
                      {(isAdmin || mine) && (
                        <button
                          type="button"
                          onClick={() => deleteMsg(m.id)}
                          title="Eliminar mensaje"
                          className="rounded p-0.5 text-slate-400 hover:text-rose-400"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 break-words text-[12px] leading-relaxed text-slate-100">
                    {m.mensaje}
                  </p>
                </div>
              );
            })}
          </div>

          {error && (
            <div className="flex items-center gap-1.5 border-t border-rose-500/30 bg-rose-950/70 px-3 py-1.5 text-[11px] text-rose-200">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}
                    {/* Emojis rápidos */}
          <div className="flex items-center justify-between border-t border-white/5 bg-black/30 px-3 py-1">
            {["👋", "👍", "🔥", "🚀", "💸", "🙌", "😅", "💪"].map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setText((prev) => (prev + em).slice(0, 240))}
                className="rounded px-1.5 py-0.5 text-sm transition hover:scale-125 hover:bg-white/10"
              >
                {em}
              </button>
            ))}
          </div>

          <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-white/10 bg-black/40 p-2.5">
            <input
              type="text"
              value={text}
              maxLength={240}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError("");
              }}
              placeholder="Preguntá qué tarea paga mejor hoy..."
              className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-orange-500/60"
            />
            <button
              type="submit"
              disabled={sending || !text.trim()}
              aria-label="Enviar mensaje"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-orange-500 to-amber-400 text-slate-950 transition hover:brightness-110 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}


 
