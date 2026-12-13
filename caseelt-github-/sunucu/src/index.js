/**
 * CaseELT ara sunucusu (Cloudflare Worker)
 *
 * İki iş yapar:
 *  1. public/ klasöründeki prototip sayfasını sunar.
 *  2. /api/ai isteklerini OpenRouter'a iletir. API anahtarı yalnızca burada,
 *     Cloudflare'in gizli değişkeninde durur; tarayıcıya hiç gitmez.
 *
 * Güvenlik önlemleri: yalnızca aynı adresten gelen istekler, IP başına istek
 * sınırı, istem uzunluğu sınırı, zaman aşımı. İstemler kaydedilmez.
 */

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_MODEL = 'openrouter/free';
const MAX_PROMPT_CHARS = 8000;
const UPSTREAM_TIMEOUT_MS = 25000;
const SYSTEM_PROMPT =
  'Yalnızca geçerli bir JSON nesnesi döndür. Açıklama, kod bloğu, düşünme notu ya da başka bir metin ekleme.';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

// "hızlı" görevler (mesaj türü) ve "varsayılan" görevler (ipucu, eşleştirme) için ayrı model seçilebilir.
// Virgülle birden çok model yazılırsa OpenRouter sırayla yedeğe geçer.
export function pickModels(env, tier) {
  const raw = (tier === 'quick' && env.MODEL_QUICK) || env.MODEL || DEFAULT_MODEL;
  return String(raw).split(',').map((m) => m.trim()).filter(Boolean).slice(0, 3);
}

async function handleAI(request, env, url) {
  if (request.method !== 'POST') return json({ code: 'method_not_allowed' }, 405);

  // Yalnızca bu sitenin kendi sayfası kullanabilsin
  const origin = request.headers.get('Origin');
  if (!origin || origin !== url.origin) return json({ code: 'forbidden' }, 403);

  if (!env.OPENROUTER_API_KEY) return json({ code: 'not_configured' }, 503);

  if (env.LIMITER) {
    const ip = request.headers.get('cf-connecting-ip') || 'anon';
    const { success } = await env.LIMITER.limit({ key: ip });
    if (!success) return json({ code: 'rate_limited' }, 429);
  }

  let body;
  try { body = await request.json(); } catch { return json({ code: 'bad_request' }, 400); }
  const prompt = body && typeof body.prompt === 'string' ? body.prompt : '';
  if (!prompt.trim() || prompt.length > MAX_PROMPT_CHARS) return json({ code: 'bad_request' }, 400);

  const models = pickModels(env, body.tier === 'quick' ? 'quick' : 'default');
  const payload = {
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt }
    ],
    temperature: 0.3,
    max_tokens: 1200,
    response_format: { type: 'json_object' }
  };
  if (models.length > 1) payload.models = models; else payload.model = models[0];

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    const r = await fetch(OPENROUTER_URL, {
      method: 'POST',
      signal: ctrl.signal,
      headers: {
        Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': url.origin,
        'X-Title': 'CaseELT'
      },
      body: JSON.stringify(payload)
    });
    if (r.status === 429) return json({ code: 'rate_limited' }, 429);
    if (r.status === 401 || r.status === 403) return json({ code: 'not_configured' }, 503);
    if (!r.ok) return json({ code: 'upstream', status: r.status }, 502);
    const data = await r.json();
    const text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (typeof text !== 'string' || !text.trim()) return json({ code: 'empty' }, 502);
    return json({ text, model: data.model || models[0] });
  } catch (e) {
    return json({ code: e && e.name === 'AbortError' ? 'timeout' : 'upstream' }, 504);
  } finally {
    clearTimeout(timer);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/health') {
      return json({ ok: Boolean(env.OPENROUTER_API_KEY), model: pickModels(env, 'default')[0] });
    }
    if (url.pathname === '/api/ai') return handleAI(request, env, url);
    if (url.pathname.startsWith('/api/')) return json({ code: 'not_found' }, 404);
    return env.ASSETS.fetch(request);
  }
};
