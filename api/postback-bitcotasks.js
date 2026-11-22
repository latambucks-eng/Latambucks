export default async function handler(req, res) {
  try {
    const urlObj = new URL(req.url, `https://${req.headers.host}`);

    if (req.body && typeof req.body === "object") {
      for (const [k, v] of Object.entries(req.body)) {
        if (v !== undefined && v !== null && !urlObj.searchParams.has(k)) {
          urlObj.searchParams.set(k, String(v));
        }
      }
    } else if (typeof req.body === "string" && req.body.includes("=")) {
      const formParams = new URLSearchParams(req.body);
      for (const [k, v] of formParams.entries()) {
        if (!urlObj.searchParams.has(k)) {
          urlObj.searchParams.set(k, v);
        }
      }
    }

    const base = "https://ednvcqdyeakdsssrpgdg.supabase.co/functions/v1/postback-bitcotasks";
    const targetUrl = base + urlObj.search;
    const originalIp = req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "";
    console.log("Forwarding to Supabase:", req.method, targetUrl, "IP:", originalIp);

    const response = await fetch(targetUrl, {
      method: "GET",
      headers: {
        "x-forwarded-for": originalIp,
        "x-bitcotasks-ip": originalIp,
      },
    });

    const text = await response.text();
    console.log("Supabase status:", response.status, "body:", text);
    return res.status(response.status).send(text);
  } catch (err) {
    console.error("Bridge error:", err?.message || err);
    return res.status(200).send("OK");
  }
}

