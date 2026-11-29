import { describe, expect, it } from 'vitest';

import { fail, json, readJson } from '../../functions/_lib/http';

function post(body: string, headers: Record<string, string> = {}): Request {
  return new Request('https://morse-lab.com/api/x', { method: 'POST', body, headers });
}

describe('readJson', () => {
  it('parses a JSON body', async () => {
    expect(await readJson(post('{"a":1}'), 100)).toEqual({ a: 1 });
  });

  it('passes the literal null through, distinct from "unreadable"', async () => {
    expect(await readJson(post('null'), 100)).toBeNull();
  });

  it('returns undefined for broken JSON', async () => {
    expect(await readJson(post('{"a":'), 100)).toBeUndefined();
    expect(await readJson(post(''), 100)).toBeUndefined();
  });

  it('refuses a body whose declared length is too large', async () => {
    expect(await readJson(post('{}', { 'content-length': '101' }), 100)).toBeUndefined();
  });

  it('refuses a too large body even when the header is missing or understates', async () => {
    const big = JSON.stringify({ a: 'x'.repeat(200) });
    const request = { headers: new Headers(), text: async () => big } as unknown as Request;
    expect(await readJson(request, 100)).toBeUndefined();

    const lying = { headers: new Headers({ 'content-length': '5' }), text: async () => big };
    expect(await readJson(lying as unknown as Request, 100)).toBeUndefined();
  });

  it('measures bytes, not characters', async () => {
    // 4 Zeichen in Anfuehrungszeichen, aber 3 Byte je Zeichen in UTF-8.
    const request = { headers: new Headers(), text: async () => '"€€€€"' } as unknown as Request;
    expect(await readJson(request, 10)).toBeUndefined();
    expect(await readJson(request, 14)).toBe('€€€€');
  });
});

describe('json', () => {
  it('sends JSON with no-store', async () => {
    const response = json({ ok: true });
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.get('content-type')).toBe('application/json; charset=utf-8');
    expect(await response.json()).toEqual({ ok: true });
  });

  it('answers 204 without a body for null, whatever status was asked for', async () => {
    const response = json(null, 200);
    expect(response.status).toBe(204);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.text()).toBe('');
  });

  it('keeps extra headers', () => {
    const extra = new Headers({ 'set-cookie': 'a=b' });
    expect(json({}, 200, extra).headers.get('set-cookie')).toBe('a=b');
  });

  // S3
  it('forbids content sniffing on every response', () => {
    expect(json({ ok: true }).headers.get('x-content-type-options')).toBe('nosniff');
    expect(json(null).headers.get('x-content-type-options')).toBe('nosniff');
    expect(fail(400, 'x').headers.get('x-content-type-options')).toBe('nosniff');
  });
});

describe('fail', () => {
  it('wraps the reason in the common shape', async () => {
    const response = fail(401, 'no session');
    expect(response.status).toBe(401);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({ error: 'no session' });
  });
});
