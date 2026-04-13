export default async function handler(req, res) {
  // CORS headers — allow any origin (adjust if you want to restrict)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { product } = req.body;

  if (!product || typeof product !== 'string' || product.trim().length === 0) {
    return res.status(400).json({ error: 'Missing product field' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured' });
  }

  const systemPrompt = `Sei un economista specializzato nella teoria marxiana del valore, con conoscenza approfondita del dibattito contemporaneo (Shaikh, Heinrich, Harvey, Negri, Postone, Vercellone) e delle evidenze empiriche di Işıkara & Mokre (2021) su 42 paesi.

Devi analizzare la tipologia di merce fornita dall'utente e produrre una risposta in JSON PURO (senza markdown, senza backtick, senza testo prima o dopo). Il JSON deve avere questa struttura:

{
  "prodotto": "nome del prodotto normalizzato",
  "deviazione_livello": "bassa" | "media" | "alta",
  "deviazione_range": "es. 10-15%" o "30-60%" o "oltre 100%",
  "analisi_breve": "2-3 frasi in italiano che spiegano il caso specifico",
  "fattori": [
    { "nome": "Intensità di capitale", "valore": "bassa/media/alta", "impatto": "frase brevissima" },
    { "nome": "Rendita di monopolio", "valore": "bassa/media/alta", "impatto": "frase brevissima" },
    { "nome": "Settore estrattivo/energetico", "valore": "sì/no/parziale", "impatto": "frase brevissima" },
    { "nome": "Valore simbolico-culturale", "valore": "bassa/media/alta", "impatto": "frase brevissima" },
    { "nome": "Quota importazioni", "valore": "bassa/media/alta", "impatto": "frase brevissima" }
  ],
  "scuola_principale": "Shaikh" | "Harvey" | "Negri/Vercellone" | "Heinrich" | "Foster/McChesney",
  "ragione_scuola": "1 frase che spiega perché quella scuola spiega meglio questo caso",
  "teoria_riferimento": "citazione breve della teoria più rilevante",
  "sfida_ia": "1 frase su come l'IA potrebbe cambiare il valore di questo prodotto (solo se rilevante, altrimenti stringa vuota)"
}

Regole empiriche da seguire:
- Prodotti labour-intensive e standardizzati (grano, tessuti base, acciaio commodity): deviazione bassa (10-20%)
- Prodotti ad alta intensità di capitale e/o monopolio moderato: deviazione media (20-40%)
- Prodotti con forte rendita di monopolio (brevetti farmaceutici, brand di lusso, software proprietario, piattaforme digitali) o settore estrattivo/energetico: deviazione alta (40-200%+)
- Prodotti con forte valore simbolico-culturale (lusso, arte, beni di status): deviazione alta anche senza brevetti formali
- Energia e materie prime estrattive: deviazione sistematicamente alta per effetto della rendita fondiaria

Rispondi SOLO con il JSON, niente altro.`;

  try {
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: systemPrompt,
        messages: [{ role: 'user', content: `Analizza questa tipologia di merce: "${product.trim()}"` }],
      }),
    });

    if (!anthropicRes.ok) {
      const err = await anthropicRes.text();
      console.error('Anthropic API error:', err);
      return res.status(502).json({ error: 'Upstream API error' });
    }

    const data = await anthropicRes.json();
    const text = data.content?.[0]?.text || '';

    // Strip accidental markdown fences
    const clean = text.replace(/```json|```/g, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(clean);
    } catch {
      console.error('JSON parse error. Raw text:', text);
      return res.status(502).json({ error: 'Invalid JSON from model' });
    }

    return res.status(200).json(parsed);

  } catch (err) {
    console.error('Handler error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
