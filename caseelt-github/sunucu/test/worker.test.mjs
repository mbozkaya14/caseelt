import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker, { pickModels } from '../src/index.js';

const ORIGIN = 'https://caseelt.ornek.workers.dev';
const env = (extra = {}) => ({
  OPENROUTER_API_KEY: 'test-key',
  MODEL: 'qwen/test:free',
  ASSETS: { fetch: async () => new Response('sayfa') },
  LIMITER: { limit: async () => ({ success: true }) },
  ...extra
});
const post = (body, headers = { Origin: ORIGIN }) =>
  new Request(ORIGIN + '/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
function mockUpstream(fn) { globalThis.fetch = fn; }

test('sayfa istekleri dosyalara gider', async () => {
  const r = await worker.fetch(new Request(ORIGIN + '/'), env());
  assert.equal(await r.text(), 'sayfa');
});
test('sağlık: anahtar varsa ok', async () => {
  const r = await worker.fetch(new Request(ORIGIN + '/api/health'), env());
  assert.deepEqual(await r.json(), { ok: true, provider: 'openrouter', model: 'qwen/test:free' });
  const r2 = await worker.fetch(new Request(ORIGIN + '/api/health'), env({ OPENROUTER_API_KEY: '' }));
  assert.equal((await r2.json()).ok, false);
});
test('başka siteden gelen istek reddedilir', async () => {
  const r = await worker.fetch(post({ prompt: 'x' }, { Origin: 'https://kotu.example' }), env());
  assert.equal(r.status, 403);
  const r2 = await worker.fetch(post({ prompt: 'x' }, {}), env());
  assert.equal(r2.status, 403);
});
test('istek sınırı aşılınca 429', async () => {
  const r = await worker.fetch(post({ prompt: 'x' }), env({ LIMITER: { limit: async () => ({ success: false }) } }));
  assert.equal(r.status, 429);
  assert.equal((await r.json()).code, 'rate_limited');
});
test('boş ya da çok uzun istem reddedilir', async () => {
  assert.equal((await worker.fetch(post({ prompt: '  ' }), env())).status, 400);
  assert.equal((await worker.fetch(post({ prompt: 'a'.repeat(9000) }), env())).status, 400);
});
test('anahtar yoksa not_configured', async () => {
  const r = await worker.fetch(post({ prompt: 'x' }), env({ OPENROUTER_API_KEY: undefined }));
  assert.equal(r.status, 503);
});
test('OpenRouter cevabı metin olarak döner, anahtar başlıkta gider', async () => {
  let sent;
  mockUpstream(async (u, init) => { sent = { u, init, body: JSON.parse(init.body) };
    return new Response(JSON.stringify({ model: 'qwen/test:free', choices: [{ message: { content: '{"type":"idea"}' } }] }), { status: 200 }); });
  const r = await worker.fetch(post({ prompt: 'Mesajı sınıflandır', tier: 'quick' }), env());
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { text: '{"type":"idea"}', model: 'qwen/test:free' });
  assert.equal(sent.u, 'https://openrouter.ai/api/v1/chat/completions');
  assert.equal(sent.init.headers.Authorization, 'Bearer test-key');
  assert.equal(sent.body.model, 'qwen/test:free');
  assert.equal(sent.body.messages[1].content, 'Mesajı sınıflandır');
});
test('birden çok model yazılınca yedek listesi gönderilir', async () => {
  assert.deepEqual(pickModels({ MODEL: 'a:free, b:free' }, 'default'), ['a:free', 'b:free']);
  assert.deepEqual(pickModels({ MODEL: 'a', MODEL_QUICK: 'k' }, 'quick'), ['k']);
  assert.deepEqual(pickModels({}, 'default'), ['openrouter/free']);
  let body;
  mockUpstream(async (u, init) => { body = JSON.parse(init.body); return new Response(JSON.stringify({ choices: [{ message: { content: '{}' } }] })); });
  await worker.fetch(post({ prompt: 'x' }), env({ MODEL: 'a:free,b:free' }));
  assert.deepEqual(body.models, ['a:free', 'b:free']);
  assert.equal(body.model, undefined);
});
test('OpenRouter hataları anlaşılır kodlara dönüşür', async () => {
  mockUpstream(async () => new Response('', { status: 429 }));
  assert.equal((await (await worker.fetch(post({ prompt: 'x' }), env())).json()).code, 'rate_limited');
  mockUpstream(async () => new Response('', { status: 500 }));
  assert.equal((await worker.fetch(post({ prompt: 'x' }), env())).status, 502);
  mockUpstream(async () => new Response(JSON.stringify({ choices: [{ message: { content: '' } }] })));
  assert.equal((await (await worker.fetch(post({ prompt: 'x' }), env())).json()).code, 'empty');
  mockUpstream(async () => { throw new Error('ağ'); });
  assert.equal((await worker.fetch(post({ prompt: 'x' }), env())).status, 504);
});

test('Gemini sağlayıcısı: doğru adres, anahtar ve tek model', async () => {
  let sent;
  mockUpstream(async (u, init) => { sent = { u, init, body: JSON.parse(init.body) };
    return new Response(JSON.stringify({ model: 'gemini-3.5-flash-lite', choices: [{ message: { content: '{"type":"idea"}' } }] })); });
  const genv = env({ PROVIDER: 'gemini', GEMINI_API_KEY: 'g-key', OPENROUTER_API_KEY: undefined, MODEL: undefined });
  const r = await worker.fetch(post({ prompt: 'x' }), genv);
  assert.equal(r.status, 200);
  assert.equal(sent.u, 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions');
  assert.equal(sent.init.headers.Authorization, 'Bearer g-key');
  assert.equal(sent.body.model, 'gemini-3.5-flash-lite');
  assert.equal(sent.body.response_format, undefined);
  assert.equal(sent.body.reasoning_effort, 'low');
  const h = await (await worker.fetch(new Request(ORIGIN + '/api/health'), genv)).json();
  assert.deepEqual(h, { ok: true, provider: 'gemini', model: 'gemini-3.5-flash-lite' });
  const none = await worker.fetch(post({ prompt: 'x' }), env({ PROVIDER: 'gemini', GEMINI_API_KEY: undefined }));
  assert.equal(none.status, 503);
});
