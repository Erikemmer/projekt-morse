import { describe, expect, it } from 'vitest';

import { relyingPartyFor } from '../../functions/_lib/rp';

function rpFor(url: string) {
  return relyingPartyFor(new Request(url));
}

describe('relyingPartyFor', () => {
  it.each([
    ['https://morse-lab.com/api/x', 'morse-lab.com'],
    ['https://www.morse-lab.com/api/x', 'www.morse-lab.com'],
    ['https://projekt-morse.pages.dev/api/x', 'projekt-morse.pages.dev'],
    ['https://a1b2c3d4.projekt-morse.pages.dev/api/x', 'a1b2c3d4.projekt-morse.pages.dev'],
  ])('allows %s', (url, id) => {
    expect(rpFor(url)).toEqual({ id, origin: new URL(url).origin, name: 'Morse Lab' });
  });

  it('keeps the port in the origin but not in the id', () => {
    expect(rpFor('http://localhost:8788/api/x')).toEqual({
      id: 'localhost',
      origin: 'http://localhost:8788',
      name: 'Morse Lab',
    });
  });

  it.each([
    'https://example.com/api/x',
    'https://evil-pages.dev/api/x',
    'https://foo.pages.dev.evil.com/api/x',
    'https://morse-lab.com.evil.com/api/x',
    'https://evilmorse-lab.com/api/x',
    'http://127.0.0.1:8788/api/x',
  ])('rejects %s', (url) => {
    expect(rpFor(url)).toBeNull();
  });

  // S2: der Kommentar in rp.ts verspricht nur das eigene Pages-Projekt.
  it.each([
    'https://someone-else.pages.dev/api/x',
    'https://pages.dev/api/x',
    'https://evilprojekt-morse.pages.dev/api/x',
    'https://projekt-morse.pages.dev.evil.com/api/x',
  ])('rejects the foreign Pages host %s', (url) => {
    expect(rpFor(url)).toBeNull();
  });
});
