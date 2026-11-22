export const config = {
  api: {
    bodyParser: false, // Leemos el body crudo nosotros para no perder nada
  },
};

export default async function handler(req, res) {
  try {
    const urlObj = new URL(req.url, `https://${req.headers.host}`);

    // Leemos el cuerpo crudo si es POST
    let rawBody = "";
    if (req.method !== "GET" && req.method !== "HEAD") {
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
      }
      rawBody = Buffer.concat(chunks).toString("utf8");
    }

    console.log("BitcoTasks RAW:", req.method, "URL:", req.url, "BODY:", rawBody);

    // Si vino JSON o form-urlencoded en el body, los pasamos a query params para Supabase
    if (rawBody) {
      try {
        const json = JSON.parse(rawBody);
        for (const [k, v] of Object.entries(json)) {
          if (v !== undefined && v !== null && !urlObj.searchParams.has(k)) {
            urlObj.searchParams.set(k, String(v));
          }
        }
      } catch {
        const formParams = new URLSearchParams(rawBody);
        for (const [k, v] of formParams.entries()) {
          if (!urlObj.searchParams.has(k)) {
            urlObj.searchParams.set(k, v);
          }
        }
      }
    }

    const base = "https://ednvcqdyeakdsssrpgdg.supabase.co/functions/v1/postback-bitcotasks";
    const targetUrl = base + urlObj.search;
    const originalIp = req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "";

    const response = await fetch(targetUrl, {
      method: "GET",
      headers: {
        "x-forwarded-for": originalIp,
        "x-bitcotasks-ip": originalIp,
      },
    });

    const text = await response.text();
    return res.status(response.status).send(text);
  } catch (err) {
    console.error("Bridge error:", err?.message || err);
    return res.status(200).send("OK");
  }
}

