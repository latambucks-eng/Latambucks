export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  // Clave interna para que solo tu Supabase pueda usar este puente
  const bridgeSecret = req.headers['x-bridge-secret'];
  if (!bridgeSecret || bridgeSecret !== process.env.SMM_BRIDGE_SECRET) {
    return res.status(401).json({ error: 'No autorizado en el puente Vercel' });
  }

  try {
    const { action, service, link, quantity } = req.body;
    const apiKey = (process.env.PROSMM_API_KEY || '').trim();
    const apiUrl = (process.env.PROSMM_API_URL || 'https://prosmm.io').trim();

    const params = new URLSearchParams();
    params.append('key', apiKey);
    params.append('action', action);

    if (service) params.append('service', String(service));
    if (link) params.append('link', String(link));
    if (quantity) params.append('quantity', String(quantity));

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'curl/8.0.0',
      },
      body: params.toString(),
    });

    const text = await response.text();
    try {
      const json = JSON.parse(text);
      return res.status(200).json(json);
    } catch {
      return res.status(400).json({ error: `ProSMM (${response.status}): ${text.slice(0, 200)}` });
    }
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
