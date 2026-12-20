/**
 * CaseELT ara sunucusu (Cloudflare Worker)
 *
 * İki iş yapar:
 *  1. public/ klasöründeki prototip sayfasını sunar.
 *  2. /api/ai isteklerini yapay zekâ sağlayıcısına (Gemini ya da OpenRouter) iletir. API anahtarı yalnızca burada,
 *     Cloudflare'in gizli değişkeninde durur; tarayıcıya hiç gitmez.
 *
 * Güvenlik önlemleri: yalnızca aynı adresten gelen istekler, IP başına istek
 * sınırı, istem uzunluğu sınırı, zaman aşımı. İstemler kaydedilmez.
 */

// İki sağlayıcı desteklenir; ikisi de aynı (OpenAI uyumlu) istek biçimini kabul eder.
const PROVIDERS = {
  openrouter: { url: 'https://openrouter.ai/api/v1/chat/completions', keyName: 'OPENROUTER_API_KEY', model: 'openrouter/free' },
  gemini: { url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', keyName: 'GEMINI_API_KEY', model: 'gemini-3.5-flash-lite' }
};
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
export function provider(env) {
  return PROVIDERS[env.PROVIDER] ? env.PROVIDER : 'openrouter';
}
function apiKey(env) {
  return env[PROVIDERS[provider(env)].keyName];
}

export function pickModels(env, tier) {
  const raw = (tier === 'quick' && env.MODEL_QUICK) || env.MODEL || PROVIDERS[provider(env)].model;
  return String(raw).split(',').map((m) => m.trim()).filter(Boolean).slice(0, 3);
}

async function handleAI(request, env, url) {
  if (request.method !== 'POST') return json({ code: 'method_not_allowed' }, 405);

  // Yalnızca bu sitenin kendi sayfası kullanabilsin
  const origin = request.headers.get('Origin');
  if (!origin || origin !== url.origin) return json({ code: 'forbidden' }, 403);

  if (!apiKey(env)) return json({ code: 'not_configured' }, 503);

  if (env.LIMITER) {
    const ip = request.headers.get('cf-connecting-ip') || 'anon';
    const { success } = await env.LIMITER.limit({ key: ip });
    if (!success) return json({ code: 'rate_limited' }, 429);
  }

  let body;
  try { body = await request.json(); } catch { return json({ code: 'bad_request' }, 400); }
  const prompt = body && typeof body.prompt === 'string' ? body.prompt : '';
  if (!prompt.trim() || prompt.length > MAX_PROMPT_CHARS) return json({ code: 'bad_request' }, 400);

  const p = provider(env);
  const models = pickModels(env, body.tier === 'quick' ? 'quick' : 'default');
  const payload = {
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt }
    ],
    max_tokens: 1200
  };
  const headers = { Authorization: `Bearer ${apiKey(env)}`, 'Content-Type': 'application/json' };
  if (p === 'gemini') {
    // Gemini: tek model; düşünme süresini kısa tut ki cevap hızlı gelsin
    payload.model = models[0];
    payload.reasoning_effort = env.REASONING || 'low';
  } else {
    payload.temperature = 0.3;
    payload.response_format = { type: 'json_object' };
    if (models.length > 1) payload.models = models; else payload.model = models[0];
    headers['HTTP-Referer'] = url.origin;
    headers['X-Title'] = 'CaseELT';
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    const r = await fetch(PROVIDERS[p].url, {
      method: 'POST',
      signal: ctrl.signal,
      headers,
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
      return json({ ok: Boolean(apiKey(env)), provider: provider(env), model: pickModels(env, 'default')[0] });
    }
    if (url.pathname === '/api/ai') return handleAI(request, env, url);
    if (url.pathname.startsWith('/api/')) return json({ code: 'not_found' }, 404);
    return env.ASSETS.fetch(request);
  }
};
