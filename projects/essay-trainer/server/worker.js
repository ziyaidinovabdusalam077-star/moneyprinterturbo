// Принимает эссе со страницы, отправляет его Claude и возвращает разбор.
import Anthropic from '@anthropic-ai/sdk';
import {DurableObject} from 'cloudflare:workers';
import {SCHEMA, MIN_WORDS, MAX_CHARS, buildPrompt, cleanReview, countWords} from '../prompt.js';

// Счётчик проверок за день. Один на всех, поэтому лимит нельзя обойти параллельными запросами.
export class Quota extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS n (day TEXT, who TEXT, c INTEGER, PRIMARY KEY (day, who))'); }
  take(day, who, perPerson, perDay) {
    const sql = this.ctx.storage.sql, get = w => sql.exec('SELECT c FROM n WHERE day = ? AND who = ?', day, w).toArray()[0]?.c || 0;
    sql.exec('DELETE FROM n WHERE day < ?', day);
    if (get(who) >= perPerson) return 'limit_person';
    if (get('*') >= perDay) return 'limit_day';
    for (const w of [who, '*']) sql.exec('INSERT INTO n VALUES (?, ?, 1) ON CONFLICT DO UPDATE SET c = c + 1', day, w);
    return '';
  }
  giveBack(day, who) { for (const w of [who, '*']) this.ctx.storage.sql.exec('UPDATE n SET c = c - 1 WHERE day = ? AND who = ? AND c > 0', day, w); }
}

async function review(env, input) {
  const client = new Anthropic({apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined});
  const msg = await client.beta.messages.stream({
    model: 'claude-opus-5-6',
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: {effort: 'medium', format: {type: 'json_schema', schema: SCHEMA}},
    messages: [{role: 'user', content: buildPrompt(input)}],
  }).finalMessage();
  if (msg.stop_reason !== 'end_turn') throw new Error(`stop_${msg.stop_reason}`);
  console.log(JSON.stringify({model: msg.model, in: msg.usage.input_tokens, out: msg.usage.output_tokens}));
  return cleanReview(JSON.parse(msg.content.filter(b => b.type === 'text').at(-1).text));
}

export default {
  async fetch(req, env, ctx) {
    const headers = {'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN, 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Methods': 'POST', Vary: 'Origin', 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'};
    const fail = (error, status) => new Response(JSON.stringify({error}), {status, headers});
    if (req.headers.get('Origin') !== env.ALLOWED_ORIGIN) return fail('origin', 403);
    if (req.method === 'OPTIONS') return new Response(null, {status: 204, headers});
    if (req.method !== 'POST') return fail('method', 405);
    if (Number(req.headers.get('Content-Length')) > 40000) return fail('too_long', 413);
    const b = await req.json().catch(() => null);
    const input = {task: String(b?.task ?? ''), essay: String(b?.essay ?? ''), lang: b?.lang === 'kk' ? 'kk' : 'ru'};
    if (!input.task || input.task.length > 500) return fail('bad_request', 400);
    if (input.essay.length > MAX_CHARS) return fail('too_long', 413);
    if (countWords(input.essay) < MIN_WORDS) return fail('too_short', 400);

    const day = new Date().toISOString().slice(0, 10);
    // Адрес не храним: только отпечаток, и только до конца дня
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${day}|${req.headers.get('CF-Connecting-IP')}|${env.ANTHROPIC_API_KEY}`));
    const who = [...new Uint8Array(hash)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
    const quota = env.QUOTA.get(env.QUOTA.idFromName('all'));
    const no = await quota.take(day, who, Number(env.PER_PERSON), Number(env.PER_DAY));
    if (no) return fail(no, 429);

    // Разбор идёт до минуты и дольше. Пробелы раз в 10 секунд не дают телефону оборвать связь, на JSON они не влияют.
    const {readable, writable} = new TransformStream(), out = writable.getWriter(), enc = new TextEncoder();
    const send = x => out.write(enc.encode(x)).catch(() => {});
    ctx.waitUntil((async () => {
      send(' ');
      const beat = setInterval(() => send(' '), 10000);
      try { const r = await review(env, input); await send(JSON.stringify({review: r})); }
      catch (e) {
        console.error(e?.status || '', e?.message);
        await quota.giveBack(day, who);
        await send(JSON.stringify({error: e?.message === 'stop_refusal' ? 'refused' : 'ai_failed'}));
      } finally { clearInterval(beat); await out.close().catch(() => {}); }
    })());
    return new Response(readable, {headers});
  },
};
