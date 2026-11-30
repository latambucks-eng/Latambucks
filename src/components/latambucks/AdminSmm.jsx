import React, { useState, useEffect, useCallback } from "react";
import { useLatamBucks } from "@/lib/latambucksStore";
import {
  RefreshCw,
  Loader2,
  Search,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Check,
  ExternalLink,
  Rocket,
} from "lucide-react";

const SUPABASE_URL = "https://supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_gF_BcQPjHQAykcpjjaNEfw_ZKZgJYyj";

export default function AdminSmm() {
  const { token } = useLatamBucks();
  const [services, setServices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");
  const [syncErr, setSyncErr] = useState("");
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState(null);
  const [orderBusyId, setOrderBusyId] = useState(null);
  const [orderMsg, setOrderMsg] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = {
        apikey: SUPABASE_ANON_KEY,
      };
      if (token) {
        headers.Authorization = "Bearer " + token;
      }

      const [srvRes, ordRes] = await Promise.all([
        fetch(
          SUPABASE_URL +
            "/rest/v1/smm_services?select=*&order=category.asc,id.asc&limit=1000",
          { headers }
        ),
        fetch(
          SUPABASE_URL +
            "/rest/v1/smm_orders?select=*,smm_services(name,provider_rate_usd)&order=created_at.desc&limit=50",
          { headers }
        ),
      ]);
      const srvData = await srvRes.json();
      const ordData = await ordRes.json();
      setServices(Array.isArray(srvData) ? srvData : []);
      setOrders(Array.isArray(ordData) ? ordData : []);
    } catch {
      setServices([]);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSync = async () => {
    setSyncing(true);
    setSyncMsg("");
    setSyncErr("");
    try {
      const headers = {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
      };
      if (token) {
        headers.Authorization = "Bearer " + token;
      }

      const res = await fetch(SUPABASE_URL + "/functions/v1/sync-smm-services", {
        method: "POST",
        headers,
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok || data?.error) {
        throw new Error(data?.error || "Error al sincronizar con ProSMM");
      }
      setSyncMsg("Catálogo actualizado: " + (data.total_synced || 0) + " servicios sincronizados.");
      loadData();
    } catch (e) {
      setSyncErr(e.message || "Error al conectar con ProSMM");
    } finally {
      setSyncing(false);
    }
  };

  const toggleActive = async (srv) => {
    setTogglingId(srv.id);
    try {
      const nextVal = !srv.active;
      const headers = {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
      };
      if (token) {
        headers.Authorization = "Bearer " + token;
      }

      await fetch(SUPABASE_URL + "/rest/v1/smm_services?id=eq." + srv.id, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ active: nextVal }),
      });
      setServices((prev) =>
        prev.map((item) => (item.id === srv.id ? { ...item, active: nextVal } : item))
      );
    } finally {
      setTogglingId(null);
    }
  };

  const approveAndSendOrder = async (orderId) => {
    setOrderBusyId(orderId);
    setOrderMsg("");
    setSyncErr("");
    try {
      const headers = {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
      };
      if (token) {
        headers.Authorization = "Bearer " + token;
      }

      const res = await fetch(SUPABASE_URL + "/functions/v1/create-smm-order", {
        method: "POST",
        headers,
        body: JSON.stringify({ approve_order_id: orderId }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) {
        throw new Error(data?.error || "No se pudo enviar la orden a ProSMM");
      }
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: "processing",
                provider_order_id: data.order?.provider_order_id || o.provider_order_id,
              }
            : o
        )
      );
      setOrderMsg(
        "¡Orden aprobada y enviada a ProSMM (#" + (data.order?.provider_order_id || "") + ")!"
      );
    } catch (e) {
      setSyncErr(e.message || "Error al aprobar orden");
    } finally {
      setOrderBusyId(null);
    }
  };

  const markOrderCompleted = async (orderId) => {
    setOrderBusyId(orderId);
    setOrderMsg("");
    try {
      const headers = {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
      };
      if (token) {
        headers.Authorization = "Bearer " + token;
      }

      await fetch(SUPABASE_URL + "/rest/v1/smm_orders?id=eq." + orderId, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ status: "completed" }),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: "completed" } : o))
      );
      setOrderMsg("Orden marcada como completada.");
    } finally {
      setOrderBusyId(null);
    }
  };

  const refundOrder = async (order) => {
    setOrderBusyId(order.id);
    setOrderMsg("");
    try {
      const headers = {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
      };
      if (token) {
        headers.Authorization = "Bearer " + token;
      }

      const res = await fetch(SUPABASE_URL + "/rest/v1/rpc/admin_reembolsar_orden_smm", {
        method: "POST",
        headers,
        body: JSON.stringify({ p_order_id: order.id }),
      });
      if (!res.ok) {
        throw new Error("No se pudo reembolsar la orden");
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: "canceled" } : o))
      );
      setOrderMsg(
        "Orden cancelada y " + order.charge_points + " pts devueltos al saldo SMM del usuario."
      );
    } catch (e) {
      setSyncErr(e.message || "Error al reembolsar orden");
    } finally {
      setOrderBusyId(null);
    }
  };

  const filtered = services.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(s.id).includes(q) ||
      String(s.name || "").toLowerCase().includes(q) ||
      String(s.category || "").toLowerCase().includes(q)
    );
  });

  return (
    <section className="rounded-2xl border border-border bg-card p-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="font-display text-sm font-semibold text-foreground">
            🚀 Impulso Social · Panel SMM ({services.length} servicios)
          </h3>
          <p className="text-[11px] text-muted-foreground">
            Aprobá pedidos pendientes, revisá tu ganancia neta y sincronizá el catálogo.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSync}
          disabled={syncing}
          className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-orange-950 transition hover:bg-orange-400 disabled:opacity-60"
        >
          {syncing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          {syncing ? "Sincronizando..." : "Sincronizar ProSMM"}
        </button>
      </div>

      {syncMsg && (
        <div className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400">
          {syncMsg}
        </div>
      )}
      {orderMsg && (
        <div className="rounded-lg bg-sky-500/10 px-3 py-2 text-xs text-sky-400">
          {orderMsg}
        </div>
      )}
      {syncErr && (
        <div className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-400">
          {syncErr}
        </div>
      )}

      {/* Bloque 1: Pedidos SMM de Usuarios */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-foreground">
          📦 Pedidos de Impulso Social ({orders.length})
        </h4>
        {orders.length === 0 ? (
          <p className="text-[11px] text-muted-foreground rounded-xl border border-border p-3">
            Todavía no hay pedidos SMM registrados.
          </p>
        ) : (
          <div className="max-h-96 overflow-y-auto divide-y divide-border rounded-xl border border-border text-xs">
            {orders.map((o) => {
              const rawCost =
                (Number(o.quantity || 0) / 1000) *
                Number(o.smm_services?.provider_rate_usd || 0);
              const rawCobrado = Number(o.charge_points || 0) / 1000;
              const rawGanancia = Math.max(0, rawCobrado - rawCost);

              const costUsd = rawCost.toFixed(3);
              const cobradoUsd = rawCobrado.toFixed(2);
              const gananciaUsd = rawGanancia.toFixed(2);

              return (
                <div key={o.id} className="p-3 space-y-2 hover:bg-background/40">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {o.provider_order_id
                          ? "ProSMM #" + o.provider_order_id
                          : "Sin enviar a ProSMM"}{" "}
                        · {o.smm_services?.name || "#" + o.service_id}
                      </p>
                      <p className="text-[11px] text-muted-foreground flex flex-wrap items-center gap-x-1.5 gap-y-1 mt-0.5">
                        <span>
                      <p className="text-[11px] text-muted-foreground flex flex-wrap items-center gap-x-1.5 gap-y-1 mt-0.5">
                        <span>
                          Cant: <strong className="text-foreground">{o.quantity}</strong>
                        </span>
                        <span>·</span>
                        <span>
                          Cobrado:{" "}
                          <strong className="text-orange-400">
                            {o.charge_points} pts (${cobradoUsd})
                          </strong>
                        </span>
                        <span>·</span>
                        <span>
                          Costo ProSMM: <strong className="text-slate-300">${costUsd}</strong>
                        </span>
                        <span>·</span>
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-bold text-emerald-400">
                          Tu ganancia: +${gananciaUsd} USD
                        </span>
                      </p>
                      <p className="text-[10px] text-muted-foreground/80 mt-0.5">
                        {new Date(o.created_at).toLocaleString()}
                      </p>
                      <a
                        href={o.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:underline truncate max-w-full mt-0.5"
                      >
                        <ExternalLink className="h-3 w-3 shrink-0" /> {o.link}
                      </a>
                    </div>

                    <span
                      className={
                        o.status === "completed"
                          ? "shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400"
                          : o.status === "canceled"
                          ? "shrink-0 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-400"
                          : o.status === "pendiente_admin"
                          ? "shrink-0 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-400"
                          : "shrink-0 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-400"
                      }
                    >
                      {o.status === "completed"
                        ? "Completado"
                        : o.status === "canceled"
                        ? "Reembolsado"
                        : o.status === "pendiente_admin"
                        ? "Pendiente de envío"
                        : "En proceso"}
                    </span>
                  </div>

                  {o.status !== "canceled" && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {o.status === "pendiente_admin" && (
                        <button
                          type="button"
                          disabled={orderBusyId === o.id}
                          onClick={() => approveAndSendOrder(o.id)}
                          className="flex items-center gap-1 rounded-lg bg-orange-500 px-3 py-1 text-[11px] font-bold text-orange-950 hover:bg-orange-400 disabled:opacity-50"
                        >
                          <Rocket className="h-3.5 w-3.5" /> Aprobar y Enviar a ProSMM
                        </button>
                      )}
                      {o.status !== "completed" && o.status !== "pendiente_admin" && (
                        <button
                          type="button"
                          disabled={orderBusyId === o.id}
                          onClick={() => markOrderCompleted(o.id)}
                          className="flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-400 hover:bg-emerald-500/25 disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" /> Marcar Completado
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={orderBusyId === o.id}
                        onClick={() => refundOrder(o)}
                        className="flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-400 hover:bg-rose-500/25 disabled:opacity-50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Cancelar y Devolver {o.charge_points} pts
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bloque 2: Buscador y control del Catálogo */}
      <div className="pt-2 space-y-2">
        <h4 className="text-xs font-semibold text-foreground">
          🛠️ Catálogo de Servicios ({services.length})
        </h4>
        <div className="relative">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar servicio por ID, red o nombre..."
            className="w-full rounded-xl border border-border bg-background pl-9 pr-3 py-2 text-xs text-foreground outline-none focus:border-orange-500"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="max-h-64 overflow-y-auto divide-y divide-border rounded-xl border border-border">
            {filtered.slice(0, 60).map((srv) => (
              <div
                key={srv.id}
                className="flex items-center justify-between gap-3 p-2.5 text-xs hover:bg-background/50"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground truncate">
                    #{srv.id} · {srv.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {srv.category} · Costo: ${srv.provider_rate_usd} → Venta:{" "}
                    <span className="text-orange-400 font-semibold">
                      {srv.user_rate_points} pts/1K
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  disabled={togglingId === srv.id}
                  onClick={() => toggleActive(srv)}
                  className={
                    srv.active
                      ? "flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-400"
                      : "flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1 text-[11px] font-medium text-rose-400"
                  }
                >
                  {srv.active ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Activo
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" /> Oculto
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
