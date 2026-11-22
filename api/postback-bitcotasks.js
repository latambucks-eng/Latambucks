export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  try {
    const urlObj = new URL(req.url, `https://${req.headers.host}`);

    if (req.method !== "GET" && req.method !== "HEAD") {
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
      }
      const rawBody = Buffer.concat(chunks).toString("utf8");
      const contentType = req.headers["content-type"] || "";

      if (contentType.includes("multipart/form-data")) {
        // Extrae cada campo de multipart/form-data limpio
        const fieldRegex = /Content-Disposition:\s*form-data;\s*name="([^"]+)"\r?\n\r?\n([\s\S]*?)\r?\n--/g;
        let match;
        while ((match = fieldRegex.exec(rawBody)) !== null) {
          const [, key, value] = match;
          if (!urlObj.searchParams.has(key)) {
            urlObj.searchParams.set(key, value.trim());
          }
        }
      } else if (rawBody) {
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


