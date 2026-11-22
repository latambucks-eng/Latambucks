export default async function handler(req, res) {
  try {
    const queryIndex = req.url.indexOf("?");
    const query = queryIndex !== -1 ? req.url.slice(queryIndex) : "";
    const targetUrl = `https://supabase.co{query}`;

    const fetchOptions = {
      method: req.method === "HEAD" ? "GET" : req.method,
      headers: {
        "content-type": req.headers["content-type"] || "application/json",
        "x-forwarded-for": req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "",
      },
    };

    if (req.method !== "GET" && req.method !== "HEAD" && req.body) {
      fetchOptions.body = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
    }

    const response = await fetch(targetUrl, fetchOptions);
    const text = await response.text();
    return res.status(response.status).send(text);
  } catch (err) {
    return res.status(200).send("OK");
  }
}
