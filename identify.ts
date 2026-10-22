import type { TreasureHunt } from './db';

const API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY;
const MODEL = process.env.EXPO_PUBLIC_CLAUDE_MODEL ?? 'claude-sonnet-5-5';

export type Identification = {
  name: string | null;
  series: string | null;
  year: number | null;
  color: string | null;
  toy_code: string | null;
  treasure_hunt: TreasureHunt;
  confidence: 'alta' | 'media' | 'baja';
  notes: string | null;
};

const PROMPT = `Eres experto en autos Hot Wheels. Identifica el auto de la foto; puede estar en su blíster o suelto.
Si está en blíster: lee el nombre del modelo, la serie con su número (ej. "HW Art Cars 3/10"), el código de producto impreso en la tarjeta (5 caracteres alfanuméricos, ej. "HKG12") y busca señales de Treasure Hunt (logo de llama en círculo en la tarjeta). Un Super Treasure Hunt lleva pintura Spectraflame, llantas de goma Real Riders y el logo "TH" en el auto.
Si está suelto: lee el nombre y el año grabados en la base.
Responde SOLO con un objeto JSON, sin texto adicional ni backticks:
{"name": string|null, "series": string|null, "year": number|null, "color": string|null, "toy_code": string|null, "treasure_hunt": "none"|"th"|"sth", "confidence": "alta"|"media"|"baja", "notes": string|null}
Usa null cuando no puedas leer un dato; no inventes. "color" es el color principal en español, en minúsculas. "year" es el año de la serie si está en la tarjeta; si no, el de la base.`;

export async function identifyCar(base64Jpeg: string): Promise<Identification> {
  if (!API_KEY) {
    throw new Error('Falta EXPO_PUBLIC_ANTHROPIC_API_KEY en el archivo .env. Agrégala y reinicia "npx expo start".');
  }

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 600,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: base64Jpeg } },
            { type: 'text', text: PROMPT },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`La API respondió ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  const text: string = (data.content ?? [])
    .filter((b: { type: string }) => b.type === 'text')
    .map((b: { text: string }) => b.text)
    .join('');
  const clean = text.replace(/```json|```/g, '').trim();
  const start = clean.indexOf('{');
  const end = clean.lastIndexOf('}');
  if (start < 0 || end < 0) throw new Error('No se pudo leer la respuesta de identificación.');

  const parsed = JSON.parse(clean.slice(start, end + 1)) as Identification;
  return {
    ...parsed,
    treasure_hunt: parsed.treasure_hunt === 'th' || parsed.treasure_hunt === 'sth' ? parsed.treasure_hunt : 'none',
  };
}
